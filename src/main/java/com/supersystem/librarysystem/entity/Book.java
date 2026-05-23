package com.supersystem.librarysystem.entity;
import java.time.LocalDate;
import lombok.Data;

@Data
public class Book {

    private Integer id;

    private String bookNo;

    private String bookName;

    private String author;

    private String category;

    private String keywords;

    private Double price;

    private Integer stock;

    private String publishCompany;

    private String remark;

    private LocalDate publishDate;

}