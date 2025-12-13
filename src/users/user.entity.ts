import { Entity, ObjectIdColumn, Column, BeforeInsert, BeforeRemove, AfterInsert, AfterUpdate, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Logger } from '@nestjs/common';
import { ObjectId } from 'mongodb';

export enum UserRole {
  ADMIN = 'admin',
  CLIENT = 'client',
}

@Entity()
export class User {
  @ObjectIdColumn()
  id: ObjectId;

  @Column()
  email: string;

  @Column()
  role: string;

  @Column()
  password: string;

  @Column({ default: false })
  active: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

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