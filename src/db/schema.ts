import { not } from 'drizzle-orm';
import { int } from 'drizzle-orm/mysql-core';
import { mysqlTable, varchar, boolean, timestamp, decimal } from 'drizzle-orm/mysql-core';
import { describe } from 'node:test';

// On défini le schéma ici. C'est ce qui sera utilisé pour créer la table dans la base de données.
// On utilise les types de Drizzle pour définir les colonnes de la table.
// Chaque colonne est définie avec un type, une longueur (si applicable) et des contraintes
export const todos = mysqlTable('todos', {
  id: varchar('id', { length: 36 }).primaryKey(),
  text: varchar('text', { length: 500 }).notNull(),
  isCompleted: boolean('is_completed').default(false).notNull(),
  createdAt: timestamp('createdAt').defaultNow().notNull(),
  updatedAt: timestamp('updatedAt').defaultNow().onUpdateNow().notNull(),
});

export const users = mysqlTable('users', {
  id: varchar('id', { length: 36 }).primaryKey(),
  email: varchar('email', {length: 50}).notNull().unique(),
  password: varchar('password', {length: 255}).notNull(),
  firstName: varchar('firstName', {length: 50}).notNull(),
  lastName: varchar('lastName', {length: 50}).notNull(),
  roleId: varchar('roleId', {length: 36}).notNull().references(() => userRoles.id),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
  // appId: varchar('appId', {length: 50}).notNull(),
  // appSecret: varchar('appSecret', {length: 255}).notNull(),
  // clientId: varchar('clientId', {length: 50}).notNull(),
  // clientSecret: varchar('clientSecret', {length: 255}).notNull()
});


export const userRoles = mysqlTable('userRoles', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', {length: 50}).notNull().unique(),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
});

export const bedroomsTypes = mysqlTable('bedroomsTypes', {
  id: varchar('id', { length: 36 }).primaryKey(),
  description: varchar('description', {length: 50}).notNull().unique(),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
});

export const bedRooms = mysqlTable('bedrooms', {
  id: varchar('id', { length: 36 }).primaryKey(),
  bedroomNumber: int('bedroomNumber').notNull(),
  bedroomType: varchar('bedroomType', {length: 50}).notNull(),
  description: varchar('description', {length: 500}).notNull(),
  nbMaxClients: int('nbMaxClients').notNull(),
  sizeInMeterSquare: decimal('sizeInMeterSquare', { precision: 10, scale: 2, mode: 'number' } ).notNull(),
  nbBeds: int('nbBeds').notNull(),
  bed1:varchar('bed1', {length: 50}).notNull().references(() => bedTypes.id),
  bed2:varchar('bed2', {length: 50}).references(() => bedTypes.id),
  price: decimal('price', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  hotelName: varchar('hotelName', {length: 50}).notNull(),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
});

export const bedTypes = mysqlTable('bedtypes', {
  id: varchar('id', { length: 36 }).primaryKey(),
  description: varchar('description', {length: 50}).notNull().unique(),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
});

export const reservations = mysqlTable('reservations', {
  id: varchar('id', { length: 36 }).primaryKey(),
  bedroomId: varchar('bedroomId', {length: 36}).notNull().references(() => bedRooms.id),
  nbClients: int('nbClients').notNull(),
  //totalPrice: decimal('totalPrice', { precision: 10, scale: 2, mode: 'number' }).notNull(),
  userId: varchar('userId', {length: 36}).notNull().references(() => users.id),
  startDate: timestamp('startDate', { fsp: 3 }).notNull(),
  endDate: timestamp('endDate', { fsp: 3 }).notNull(),
  isCanceled: boolean('isCanceled').default(false).notNull(),
  transactionId: varchar('transactionId', {length: 36}),
  status: varchar('status', {length: 50}).notNull().default('pending'),
  createdAt: timestamp('createdAt', { fsp: 3 }).defaultNow().notNull(),
  updatedAt: timestamp('updatedAt', { fsp: 3 }).defaultNow().onUpdateNow().notNull(),
});

