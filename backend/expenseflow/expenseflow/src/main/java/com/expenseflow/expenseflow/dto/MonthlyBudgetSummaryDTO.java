
package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class MonthlyBudgetSummaryDTO {

    private Long budgetId;

    private BigDecimal monthlyIncome;

    private BigDecimal needsAmount;

    private BigDecimal wantsAmount;

    private BigDecimal savingsTarget;

    private BigDecimal totalAllocated;

    private BigDecimal remainingUnallocated;
}
