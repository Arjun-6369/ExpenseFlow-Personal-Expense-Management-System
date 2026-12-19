
package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class AllocationSummaryDTO {

    private Long allocationId;
    private String category;
    private BigDecimal allocatedAmount;
    private BigDecimal totalSpent;
    private BigDecimal remainingAmount;
}
