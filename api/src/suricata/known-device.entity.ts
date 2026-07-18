import { Entity, PrimaryColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class KnownDevice {
  @PrimaryColumn()
  ip: string; // the IP address acts as the unique identifier

  @CreateDateColumn()
  firstSeenAt: Date;

  @Column({ nullable: true })
  lastSeenAt: Date;
}
