import { world, system } from "@minecraft/server";

// Основной цикл для проверки прыжков игрока
system.runInterval(() => {
    const overworld = world.getDimension("overworld");
    
    // Получаем всех игроков
    const players = world.getPlayers();
    
    for (const player of players) {
        // Проверяем, находится ли игрок в воздухе (прыгает)
        if (!player.isSneaking && player.velocity.y > 0.1) {
            // Игрок прыгает - создаем зеленый газ (частицы)
            const pos = player.location;
            
            // Спавним частицы зеленого газа под ногами
            try {
                overworld.spawnParticle("highjump:green_gas", {
                    x: pos.x,
                    y: pos.y - 0.5,
                    z: pos.z
                });
            } catch (e) {
                // Если кастомные частицы не работают, пробуем стандартные
                try {
                    overworld.spawnParticle("minecraft:smoke_emitter", {
                        x: pos.x,
                        y: pos.y - 0.5,
                        z: pos.z
                    });
                } catch (e2) {
                    // Игнорируем ошибки
                }
            }
        }
    }
}, 3); // Проверка каждые 3 тика (быстрее для лучшего эффекта)

// Переменная для отслеживания состояния на земле
const onGroundMap = new Map();

// Обработка события движения игрока для обнаружения прыжка
world.afterEvents.playerMove.subscribe((event) => {
    const player = event.player;
    const playerId = player.id;
    
    const wasOnGround = onGroundMap.get(playerId) || false;
    const isOnGround = player.isSneaking || player.velocity.y <= 0.1;
    
    // Если игрок был на земле и теперь в воздухе - это прыжок
    if (wasOnGround && !isOnGround && player.velocity.y > 0) {
        // Увеличиваем вертикальную скорость для высокого прыжка
        const vel = player.getVelocity();
        player.setVelocity({
            x: vel.x,
            y: 1.5, // Очень высокий прыжок
            z: vel.z
        });
    }
    
    // Обновляем состояние
    onGroundMap.set(playerId, isOnGround);
});
