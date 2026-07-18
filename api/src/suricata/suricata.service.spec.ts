import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Tail } from "tail";
import { SuricataEvent } from "./suricata-event.entity";

@Injectable()
export class SuricataService implements OnModuleInit {
  private readonly logger = new Logger(SuricataService.name);
  private readonly eveJsonPath = "/var/log/suricata/eve.json";

  constructor(
    @InjectRepository(SuricataEvent)
    private eventsRepository: Repository<SuricataEvent>,
  ) {}

  onModuleInit() {
    this.logger.log(`Starting to tail ${this.eveJsonPath}`);

    const tail = new Tail(this.eveJsonPath);

    tail.on("line", (line: string) => {
      this.handleLine(line);
    });

    tail.on("error", (error: unknown) => {
      this.logger.error("Tail error:", error);
    });
  }

  private async handleLine(line: string) {
    try {
      const parsed = JSON.parse(line);

      // Only store event types we actually care about for now
      const relevantTypes = ["alert", "dns"];
      if (!relevantTypes.includes(parsed.event_type)) {
        return;
      }

      const event = this.eventsRepository.create({
        eventType: parsed.event_type,
        srcIp: parsed.src_ip ?? null,
        destIp: parsed.dest_ip ?? null,
        alertSignature: parsed.alert?.signature ?? null,
        rawJson: line,
      });

      await this.eventsRepository.save(event);
      this.logger.log(
        `Saved ${parsed.event_type} event: ${parsed.src_ip} -> ${parsed.dest_ip}`,
      );
    } catch (err) {
      // Suricata sometimes writes partial lines mid-write, safe to ignore parse failures
      this.logger.debug("Skipped unparseable line");
    }
  }

  async findAll() {
    return this.eventsRepository.find({
      order: { createdAt: "DESC" },
      take: 100,
    });
  }
}
