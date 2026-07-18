import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tail } from 'tail';
import { SuricataEvent } from './suricata-event.entity';
import { KnownDevice } from './known-device.entity';

@Injectable()
export class SuricataService implements OnModuleInit {
  private readonly logger = new Logger(SuricataService.name);
  private readonly eveJsonPath = '/var/log/suricata/eve.json';

  constructor(
    @InjectRepository(SuricataEvent)
    private eventsRepository: Repository<SuricataEvent>,
    @InjectRepository(KnownDevice)
    private devicesRepository: Repository<KnownDevice>,
  ) {}

  onModuleInit() {
    this.logger.log(`Starting to tail ${this.eveJsonPath}`);

    const tail = new Tail(this.eveJsonPath);

    tail.on('line', (line: string) => {
      this.handleLine(line);
    });

    tail.on('error', (error: unknown) => {
      this.logger.error('Tail error:', error);
    });
  }

  private async handleLine(line: string) {
    try {
      const parsed = JSON.parse(line);

      if (parsed.event_type === 'alert') {
        await this.handleAlert(parsed, line);
      } else if (parsed.event_type === 'dns') {
        await this.handleDns(parsed, line);
      }
    } catch (err) {
      this.logger.debug('Skipped unparseable line');
    }
  }

  // Returns true if this IP has never been seen before (i.e. it's new)
  private async checkAndRecordDevice(ip: string | undefined): Promise<boolean> {
    if (!ip) return false;

    const existing = await this.devicesRepository.findOne({ where: { ip } });

    if (existing) {
      existing.lastSeenAt = new Date();
      await this.devicesRepository.save(existing);
      return false;
    } else {
      const device = this.devicesRepository.create({
        ip,
        lastSeenAt: new Date(),
      });
      await this.devicesRepository.save(device);
      this.logger.warn(`New device detected: ${ip}`);
      return true;
    }
  }

  private async handleAlert(parsed: any, line: string) {
    const isNewDevice = await this.checkAndRecordDevice(parsed.src_ip);

    const event = this.eventsRepository.create({
      eventType: 'alert',
      srcIp: parsed.src_ip ?? null,
      destIp: parsed.dest_ip ?? null,
      alertSignature: parsed.alert?.signature ?? null,
      isNewDevice,
      rawJson: line,
    });
    await this.eventsRepository.save(event);
    this.logger.log(`Saved alert: ${parsed.alert?.signature}`);
  }

  private async handleDns(parsed: any, line: string) {
    const flowId = parsed.flow_id?.toString();
    if (!flowId) return;

    const dnsType = parsed.dns?.type;
    const domain = parsed.dns?.queries?.[0]?.rrname;

    const existing = await this.eventsRepository.findOne({
      where: { flowId, eventType: 'dns' },
    });

    if (dnsType === 'request' || !existing) {
      if (!existing) {
        const isNewDevice = await this.checkAndRecordDevice(parsed.src_ip);

        const event = this.eventsRepository.create({
          eventType: 'dns',
          flowId,
          srcIp: parsed.src_ip ?? null,
          destIp: parsed.dest_ip ?? null,
          dnsQuery: domain ?? null,
          isNewDevice,
          rawJson: line,
        });
        await this.eventsRepository.save(event);
        this.logger.log(`Saved dns query: ${domain}`);
      }
    } else if (dnsType === 'response' && existing) {
      const answers = parsed.dns?.grouped?.A ?? parsed.dns?.grouped?.AAAA ?? [];
      existing.resolvedIps = answers.join(', ') || null;
      await this.eventsRepository.save(existing);
      this.logger.log(`Updated dns answer: ${domain} -> ${answers.join(', ')}`);
    }
  }

  async findAll() {
    return this.eventsRepository.find({
      order: { createdAt: 'DESC' },
      take: 100,
    });
  }
}
