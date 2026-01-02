import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { RedisService } from './redis/redis.service';

@Injectable()
export class AppService {
  constructor(private redisService: RedisService) {}
  getHello(): string {
    return 'Hello World!';
  }
  async sendEmail(): Promise<{ id: string; messageId: string }> {
    const id = uuidv4();
    const message = {
      id,
      to: 'eze@gmail.com',
      subject: 'defualt',
      body: 'hello world',
    };

    //si lo creo de esta manera va a poner o crear key nuevas con mensajes nuevos

    const messageId = await this.redisService.xadd(
      `stream:email:${id}`,
      message,
    );

    //   const messageId = await this.redisService.xadd(
    //   `stream:email:22`,
    //   message,
    // );
    //si lo poingo de esta menra y lo voy enviando se van
    //generando los mensajes uno tras otro
    //pero no se van a generar nuevas key

    return { id, messageId };
  }
}
