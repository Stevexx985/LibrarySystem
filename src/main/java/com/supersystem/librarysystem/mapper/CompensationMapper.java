package com.supersystem.librarysystem.mapper;

import com.supersystem.librarysystem.entity.Compensation;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface CompensationMapper {

    @Select("select * from compensation")
    List<Compensation> findAll();

    @Insert("""
        insert into compensation
        (borrow_id, compensation_type, amount, description)
        values
        (#{borrowId}, #{compensationType}, #{amount}, #{description})
    """)
    int add(Compensation compensation);
}