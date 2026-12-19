
package com.expenseflow.expenseflow.service;

import com.expenseflow.expenseflow.dto.IncomeRequestDTO;
import com.expenseflow.expenseflow.dto.IncomeResponseDTO;
import com.expenseflow.expenseflow.entity.Income;
import com.expenseflow.expenseflow.entity.User;
import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class IncomeService {

    private final IncomeRepository incomeRepository;

    @Transactional
    public IncomeResponseDTO addIncome(
            IncomeRequestDTO requestDTO, User currentUser) {

        Income income = new Income();

        income.setSource(requestDTO.getSource());
        income.setAmount(requestDTO.getAmount());
        income.setDate(requestDTO.getDate());
        income.setDescription(requestDTO.getDescription());
        income.setUser(currentUser);

        Income savedIncome = incomeRepository.save(income);

        return convertToDTO(savedIncome);
    }

    @Transactional(readOnly = true)
    public List<IncomeResponseDTO> getAllIncome(User currentUser) {

        return incomeRepository.findAllByUser_Id(currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public IncomeResponseDTO getIncomeById(
            Long id, User currentUser) {

        Income income = incomeRepository
                .findByIdAndUser_Id(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Income not found with id: " + id
                ));

        return convertToDTO(income);
    }

    @Transactional
    public void deleteIncome(Long id, User currentUser) {

        Income income = incomeRepository
                .findByIdAndUser_Id(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Income not found with id: " + id
                ));

        incomeRepository.delete(income);
    }

    private IncomeResponseDTO convertToDTO(Income income) {

        IncomeResponseDTO responseDTO = new IncomeResponseDTO();

        responseDTO.setId(income.getId());
        responseDTO.setSource(income.getSource());
        responseDTO.setAmount(income.getAmount());
        responseDTO.setDate(income.getDate());
        responseDTO.setDescription(income.getDescription());

        return responseDTO;
    }
}
