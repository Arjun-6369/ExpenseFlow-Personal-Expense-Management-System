
package com.expenseflow.expenseflow.service;

import com.expenseflow.expenseflow.dto.SavingRequestDTO;
import com.expenseflow.expenseflow.dto.SavingResponseDTO;

import com.expenseflow.expenseflow.entity.Saving;
import com.expenseflow.expenseflow.entity.User;

import com.expenseflow.expenseflow.exception.ResourceNotFoundException;
import com.expenseflow.expenseflow.repository.SavingRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SavingService {

    private final SavingRepository savingRepository;

    public SavingService(SavingRepository savingRepository) {
        this.savingRepository = savingRepository;
    }

    private SavingResponseDTO convertToDTO(Saving saving) {

        SavingResponseDTO responseDTO = new SavingResponseDTO();

        responseDTO.setId(saving.getId());
        responseDTO.setAmount(saving.getAmount());
        responseDTO.setDate(saving.getDate());
        responseDTO.setDescription(saving.getDescription());

        return responseDTO;
    }

    @Transactional
    public SavingResponseDTO addSaving(
            SavingRequestDTO requestDTO,
            User currentUser) {

        Saving saving = new Saving();

        saving.setAmount(requestDTO.getAmount());
        saving.setDate(requestDTO.getDate());
        saving.setDescription(requestDTO.getDescription());
        saving.setUser(currentUser);

        Saving savedSaving = savingRepository.save(saving);

        return convertToDTO(savedSaving);
    }

    @Transactional(readOnly = true)
    public List<SavingResponseDTO> getAllSavings(User currentUser) {

        return savingRepository.findAllByUser_Id(currentUser.getId())
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public SavingResponseDTO getSavingById(
            Long id,
            User currentUser) {

        Saving saving = savingRepository
                .findByIdAndUser_Id(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Saving not found with id: " + id));

        return convertToDTO(saving);
    }

    @Transactional
    public SavingResponseDTO updateSaving(
            Long id,
            SavingRequestDTO requestDTO,
            User currentUser) {

        Saving existingSaving = savingRepository
                .findByIdAndUser_Id(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Saving not found with id: " + id));

        existingSaving.setAmount(requestDTO.getAmount());
        existingSaving.setDate(requestDTO.getDate());
        existingSaving.setDescription(requestDTO.getDescription());

        Saving updatedSaving = savingRepository.save(existingSaving);

        return convertToDTO(updatedSaving);
    }

    @Transactional
    public void deleteSaving(Long id, User currentUser) {

        Saving saving = savingRepository
                .findByIdAndUser_Id(id, currentUser.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Saving not found with id: " + id));

        savingRepository.delete(saving);
    }
}
