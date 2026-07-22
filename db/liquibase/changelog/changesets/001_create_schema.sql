-- liquibase formatted sql

-- changeset huseyin:001-create-schema
CREATE SCHEMA IF NOT EXISTS sch_payment_rule_engine;

-- changeset huseyin:002-create-rules-table
CREATE TABLE sch_payment_rule_engine.rules
(
    id                   BIGSERIAL PRIMARY KEY,
    short_description    TEXT,
    description          TEXT,
    version              BIGINT,
    rule                 TEXT,
    validity_start_date  TIMESTAMPTZ,
    validity_finish_date TIMESTAMPTZ,
    created_at           TIMESTAMPTZ,
    updated_at           TIMESTAMPTZ,
    deleted_at           TIMESTAMPTZ
);

CREATE INDEX idx_rules_deleted_at ON sch_payment_rule_engine.rules (deleted_at);
