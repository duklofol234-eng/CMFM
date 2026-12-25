import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const flyingPlayers = new Set();

function openMenu(player) {
    const isFlying = flyingPlayers.has(player.id);
    const form = new ActionFormData()
        .title("§l§bCMFM")
        .body("Выбери действие:")
        .button(isFlying ? "Полёт: §aВКЛ\n§7(Нажми чтобы выключить)" : "Полёт: §cВЫКЛ\n§7(Нажми чтобы включить)");

    form.show(player).then((response) => {
        if (response.canceled) return;
        if (response.selection === 0) {
            toggleFly(player);
        }
    });
}

function toggleFly(player) {
    if (flyingPlayers.has(player.id)) {
        flyingPlayers.delete(player.id);
        player.runCommandAsync("effect @s levitation clear");
        player.runCommandAsync("effect @s slow_falling 5 0 true");
        player.sendMessage("§cПолёт выключен");
    } else {
        flyingPlayers.add(player.id);
        player.sendMessage("§aПолёт включён (смотри вверх — взлетаешь, вниз — спускаешься)");
    }
}

world.afterEvents.itemUse.subscribe((event) => {
    const { source: player, itemStack } = event;
    if (itemStack.typeId === "minecraft:compass") {
        openMenu(player);
    }
});

system.runInterval(() => {
    for (const player of world.getAllPlayers()) {
        if (!flyingPlayers.has(player.id)) continue;

        const pitch = player.getRotation().x;
        if (pitch < -20) {
            player.runCommandAsync("effect @s levitation 1 2 true");
        } else if (pitch > 25) {
            player.runCommandAsync("effect @s levitation clear");
            player.runCommandAsync("effect @s slow_falling 1 0 true");
        } else {
            player.runCommandAsync("effect @s levitation clear");
            player.runCommandAsync("effect @s slow_falling 1 1 true");
        }
    }
}, 2);

world.afterEvents.playerSpawn.subscribe((event) => {
    if (event.initialSpawn) {
        event.player.sendMessage("§e[CMFM загружен] Возьми Компас и нажми по экрану для открытия меню!");
    }
});
