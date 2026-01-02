// src/worker/worker.service.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class WorkerService implements OnModuleInit {
  constructor(private redisService: RedisService) {}

  onModuleInit() {
    console.log('Worker iniciado, escuchando emails...');
    this.escucharEmails();
  }

  async escucharEmails() {
    const streamLastIds: Record<string, string> = {};

    while (true) {
      try {
        // Obtener todos los streams
        const streams = await this.redisService.keys('stream:email:*');

        if (streams.length === 0) {
          await this.sleep(1000);
          continue;
        }

        // Preparar lastIds
        for (const stream of streams) {
          if (!streamLastIds[stream]) {
            streamLastIds[stream] = '0';
          }
        }

        const lastIds = streams.map((s) => streamLastIds[s]);

        // Usar la nueva función
        const mensajes = await this.redisService.xreadBlockMultiple(
          streams,
          lastIds,
          5000, // timeout 5 segundos para no quedarse trabado si no hay streams nuevos
        );

        for (const mensaje of mensajes) {
          console.log(`Procesando email: ${mensaje.id || 'sin ID'}`);
          console.log(`Stream: ${mensaje.stream}`);
          console.log(`Para: ${mensaje.to}`);
          console.log(`Asunto: ${mensaje.subject}`);

          // Simular envío
          await this.sleep(9000);

          // Borrar stream
          await this.redisService.del(mensaje.stream);

          console.log(`Email ${mensaje.id || mensaje.messageId} enviado ✓`);

          // Actualizar lastId
          streamLastIds[mensaje.stream] = mensaje.messageId;
        }
      } catch (error) {
        console.error('Error en worker:', error);
        await this.sleep(5000);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
