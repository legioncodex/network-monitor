import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity()
export class SuricataEvent {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  eventType: string; // e.g. "alert", "dns", "flow"

  @Column({ nullable: true })
  flowId: string; // links a DNS request to its response

  @Column({ nullable: true })
  srcIp: string;

  @Column({ nullable: true })
  destIp: string;

  @Column({ nullable: true })
  dnsQuery: string; // the domain being looked up, e.g. "google.com"

  @Column({ nullable: true })
  resolvedIps: string; // comma-separated IPs the domain resolved to, once known

  @Column({ nullable: true })
  alertSignature: string; // only present when eventType is "alert"

  @Column('text')
  rawJson: string; // full original event, in case we need details later

  @CreateDateColumn()
  createdAt: Date;

  @Column({ default: false })
  isNewDevice: boolean;
}
