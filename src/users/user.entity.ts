import { Entity, PrimaryGeneratedColumn,ObjectIdColumn, Column, BeforeInsert, BeforeRemove, AfterInsert, AfterUpdate } from 'typeorm';
import { Logger } from '@nestjs/common';

/*@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  active: boolean;

  @BeforeInsert()
  logInsert() {
    Logger.log(`BeforeInsert: Creating user with email: ${this.email}`, User.name);
  }

  @AfterInsert()
  logAfterInsert() {
    Logger.log(`AfterInsert: User created with email: ${this.email}`, User.name);
  }

  @BeforeRemove()
  logRemove() {
    Logger.log(`BeforeRemove: Removing user with id: ${this.id}`, User.name);
  }

  @AfterUpdate()
  logUpdate() {
    Logger.log(`AfterUpdate: User updated with id: ${this.id}`, User.name);
  }
}*/

@Entity()
export class User {
  @ObjectIdColumn()
  id: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: false })
  active: boolean;

  @BeforeInsert()
  logInsert() {
    Logger.log(`BeforeInsert: Creating user with email: ${this.email}`, User.name);
  }

  @AfterInsert()
  logAfterInsert() {
    Logger.log(`AfterInsert: User created with email: ${this.email}`, User.name);
  }

  @BeforeRemove()
  logRemove() {
    Logger.log(`BeforeRemove: Removing user with id: ${this.id}`, User.name);
  }

  @AfterUpdate()
  logUpdate() {
    Logger.log(`AfterUpdate: User updated with id: ${this.id}`, User.name);
  }
}