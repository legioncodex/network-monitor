import { Controller, Get } from '@nestjs/common';
import { SuricataService } from './suricata.service';

@Controller('events')
export class SuricataController {
  constructor(private readonly suricataService: SuricataService) {}

  @Get()
  findAll() {
    return this.suricataService.findAll();
  }
}
