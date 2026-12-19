
package com.expenseflow.expenseflow.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class SavingResponseDTO {

    private Long id;
    private BigDecimal amount;
    private LocalDate date;
    private String description;
}
