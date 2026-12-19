
package com.expenseflow.expenseflow.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class AuthResponseDTO {

    private String token;
    private String tokenType;
    private UserResponseDTO user;
}
