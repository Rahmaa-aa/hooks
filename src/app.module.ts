import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './users/user.module';

/*@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql', // Change from 'mongodb' to 'mysql'
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: '', // XAMPP default is empty
      database: 'userrr', // Create this database in phpMyAdmin
      entities: [__dirname + '/**/
    /*  *.entity{.ts,.js}'],
      synchronize: true,
    }),
   UserModule,
 ],
})*/
@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mongodb',
     url: 'mongodb://localhost:27018/usersProject', 
      database: 'usersProject', 
      
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    UserModule,
  ],
})
export class AppModule {}

//checke the container docker ps
//start it docker start mongodb-latest
//stop it docker stop mongodb-latest
//the mongo connection mongodb://localhost:27018    
// this is just for the commit seperatly 
