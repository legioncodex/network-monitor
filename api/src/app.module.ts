import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SuricataModule } from './suricata/suricata.module';
import { SuricataEvent } from './suricata/suricata-event.entity';
import { KnownDevice } from './suricata/known-device.entity';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'network-monitor.sqlite',
      entities: [SuricataEvent, KnownDevice],
      synchronize: true, // auto-creates tables from entities — fine for dev, not for production
    }),
    SuricataModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
  