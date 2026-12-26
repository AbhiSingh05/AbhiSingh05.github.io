import type { FC } from "react";
import type { Sim } from "./Sim";

export interface SimModule { create: () => Sim; Panel: FC<{ sim: never }> }
/** Keeps a simulation and its panel in step without repeating the type everywhere. */
export const defineSim = <S extends Sim>(create: () => S, Panel: FC<{ sim: S }>): SimModule => ({ create, Panel: Panel as SimModule["Panel"] });
