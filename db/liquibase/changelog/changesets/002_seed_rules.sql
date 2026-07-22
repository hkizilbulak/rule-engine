-- liquibase formatted sql

-- changeset huseyin:003-seed-rules
INSERT INTO sch_payment_rule_engine.rules (id, short_description, description, rule, version, validity_start_date, validity_finish_date, created_at, updated_at)
VALUES (1,
        'Masterpass Kampanyası',
        'Masterpass debit karta 250 TL üzeri %10 indirim',
        'rule MasterpassCampaign1 "Masterpass Kampanyasi Debit" salience 300 {
    when
        request.Card.Type == "DEBIT" && request.TotalAmount > 250.00
    then
        response.AddCampaign(1, "Masterpass Kampanyası", "Masterpass debit karta 250 TL üzeri %10 indirim", 0);
        response.AddAction(1, 100, "PercentDiscount", "percent", "10", "companyId", "1234");
        Retract("MasterpassCampaign1");
}',
        0,
        '2024-01-01 00:00:00+00',
        '2099-12-31 23:59:59+00',
        NOW(), NOW());

INSERT INTO sch_payment_rule_engine.rules (id, short_description, description, rule, version, validity_start_date, validity_finish_date, created_at, updated_at)
VALUES (2,
        'Tutar Kampanyası',
        '250 TL üzeri 5 TL indirim',
        'rule AmountCampaign1 "Tutar Kampanyasi" salience 100 {
    when
        request.TotalAmount > 250.00
    then
        response.AddCampaign(2, "Tutar Kampanyası", "250 TL üzeri 5 TL indirim", 0);
        response.AddAction(2, 200, "AmountDiscount", "amount", "5", "companyId", "1234");
        Retract("AmountCampaign1");
}',
        0,
        '2024-01-01 00:00:00+00',
        '2099-12-31 23:59:59+00',
        NOW(), NOW());
