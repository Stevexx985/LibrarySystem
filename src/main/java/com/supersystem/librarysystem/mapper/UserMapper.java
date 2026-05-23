package com.supersystem.librarysystem.mapper;

import com.supersystem.librarysystem.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface UserMapper {

    @Select("""
        select * from user
        where username = #{username}
        and password = #{password}
    """)
    User login(String username, String password);
}