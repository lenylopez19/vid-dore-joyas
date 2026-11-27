/**
 * Arranque para generar las páginas al compilar (prerender). No hay servidor:
 * `ng build` corre la aplicación aquí mismo y guarda el HTML ya pintado de
 * cada ruta (`outputMode: static` en angular.json), que es lo que se publica.
 */
import { bootstrapApplication, type BootstrapContext } from '@angular/platform-browser';
import { App } from './app/app';
import { serverConfig } from './app/app.config.server';

const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, serverConfig, context);

export default bootstrap;
