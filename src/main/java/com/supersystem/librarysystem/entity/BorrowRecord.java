package com.supersystem.librarysystem.entity;

import lombok.Data;

import java.time.LocalDate;

@Data
public class BorrowRecord {

    private Integer id;

    private Integer bookId;

    private Integer readerId;

    private LocalDate borrowDate;

    private LocalDate deadline;

    private LocalDate returnDate;

    private String status;

    private Integer renewCount;

    private String remark;
}
