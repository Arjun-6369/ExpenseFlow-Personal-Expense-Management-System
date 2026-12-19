
package com.expenseflow.expenseflow.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class AllocationResponseDTO {

    private Long id;
    private String category;
    private BigDecimal amount;
    private Long monthlyBudgetId;
}
