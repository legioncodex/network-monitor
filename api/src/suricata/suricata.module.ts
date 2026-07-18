import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SuricataService } from './suricata.service';
import { SuricataController } from './suricata.controller';
import { SuricataEvent } from './suricata-event.entity';
import { KnownDevice } from './known-device.entity';


@Module({
  imports: [TypeOrmModule.forFeature([SuricataEvent, KnownDevice])],
  providers: [SuricataService],
  controllers: [SuricataController],
})
export class SuricataModule {}
