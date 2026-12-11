/* Einstieg für das 3D-Bündel: Zimmer und Klassenstadt */
import { mount } from "./room3d.js";
import { mountTown, GOALS, HOUSE_LEVELS, SKINS, houseLevel } from "./town3d.js";
window.GL2Room3d = { mount };
window.GL2Town3d = { mountTown, GOALS, HOUSE_LEVELS, SKINS, houseLevel };
