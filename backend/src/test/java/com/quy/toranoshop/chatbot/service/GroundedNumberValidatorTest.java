package com.quy.toranoshop.chatbot.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class GroundedNumberValidatorTest {

    @Test
    void acceptsNumbersPresentInDatabaseFactsEvenWhenFormattedForVietnamese() {
        assertTrue(GroundedNumberValidator.containsOnlyKnownNumbers(
                "Giá 449.000đ, tồn kho 12", "giaBanHienTai:449000, tonKho:12"));
    }

    @Test
    void rejectsNumbersNotPresentInFactsOrTheQuestion() {
        assertFalse(GroundedNumberValidator.containsOnlyKnownNumbers(
                "Giá 500.000đ", "giaBanHienTai:449000"));
    }

    @Test
    void allowsListOrdinalsButStillChecksNumericalClaims() {
        assertTrue(GroundedNumberValidator.containsOnlyKnownNumbers(
                "1. Áo polo HSTP904\n2. Áo sơ mi HSTB301", "HSTP904 HSTB301"));
        assertTrue(GroundedNumberValidator.containsOnlyKnownNumbers(
                "**1.** Áo polo HSTP904", "HSTP904"));
        assertFalse(GroundedNumberValidator.containsOnlyKnownNumbers(
                "1. Áo polo giảm 40%", "HSTP904"));
    }
}
