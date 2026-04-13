import {
    boolean,
    pgEnum,
    pgTable,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';

export const providerEnum = pgEnum('provider', ['google', 'apple']);

export const users = pgTable(
    'users',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        provider: providerEnum('provider').notNull(),
        providerSub: text('provider_sub').notNull(),
        email: text('email'),
        name: text('name'),
        photoUrl: text('photo_url'),
        emailVerified: boolean('email_verified').default(false).notNull(),
        createdAt: timestamp('created_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .defaultNow()
            .notNull(),
    },
    (table) => [
        uniqueIndex('users_provider_provider_sub_uidx').on(
            table.provider,
            table.providerSub,
        ),
    ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
