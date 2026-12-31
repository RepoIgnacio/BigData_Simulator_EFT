'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const CARPETA = path.join(__dirname, '..', '..', 'cloudformation');
const PLANTILLA = path.join(CARPETA, 'centro-datos-bigdata-eft.yaml');
const leer = () => fs.readFileSync(PLANTILLA, 'utf8');
test('la plantilla de CloudFormation se llama centro-datos-bigdata-eft.yaml', () => {
  const plantillas = fs.readdirSync(CARPETA).filter((f) => f.endsWith('.yaml') || f.endsWith('.yml'));
  assert.deepEqual(plantillas, ['centro-datos-bigdata-eft.yaml']);
});
test('la plantilla solo usa caracteres ASCII (la consola de CloudFormation muestra mal las tildes)', () => {
  const malos = [];
  fs.readFileSync(PLANTILLA).toString('latin1').split('\n').forEach((linea, i) => {
    if ([...linea].some((c) => c.charCodeAt(0) > 127)) malos.push(`linea ${i + 1}: ${linea.trim().slice(0, 60)}`);
  });
  assert.deepEqual(malos, []);
});
test('la plantilla no depende de openssl para las claves internas', () => {
  const texto = leer();
  assert.ok(!/openssl rand/.test(texto));
  assert.match(texto, /\/dev\/urandom/);
});
test('AbrirSSH viene en si por defecto (para instalar Superset con EC2 Instance Connect)', () => {
  assert.match(leer(), /  AbrirSSH:\n    Type: String\n    Default: 'si'/);
});
test('NombreParDeClaves viene en vockey e indica donde descargarlo', () => {
  assert.match(leer(), /  NombreParDeClaves:\n    Type: String\n    Default: 'vockey'\n    Description: .*AWS Details/);
});
test('el bucket se llama centro-datos-bigdata-eft-bucket- y un sufijo de la pila', () => {
  const texto = leer();
  assert.match(texto, /BucketName: !Join/);
  assert.match(texto, /- - centro-datos-bigdata-eft-bucket\n/);
  assert.match(texto, /!Split \['\/', !Ref 'AWS::StackId'\]/);
});
test('el periodo de los datos se elige con el parametro PeriodoDatos, en auto por defecto', () => {
  const texto = leer();
  assert.match(texto, /  PeriodoDatos:\n    Type: String\n    Default: auto/);
  assert.match(texto, /PERIODO_DATOS_PARAM=\"\$\{PeriodoDatos\}\"/);
  assert.ok(!texto.includes('AnioDatos'));
});
test('la plantilla clona el repositorio del EFT y nombra la instancia y las etiquetas como eft', () => {
  const texto = leer();
  assert.match(texto, /Default: https:\/\/github.com\/RepoIgnacio\/BigData_Simulator_EFT.git/);
  assert.match(texto, /\{ Key: Name, Value: centro-datos-big-data-eft \}/);
  assert.equal((texto.match(/\{ Key: Plataforma, Value: eft \}/g) || []).length, 2);
  assert.match(texto, /  FlujoKinesis:\n    Type: String\n    Default: citibike-stream/);
  assert.ok(!/semanal|retail|Cordillera/i.test(texto));
});
test('el modo EFT va fijo en la plantilla: sin parametro Evaluacion y con EVALUACION=eft en el .env de la instancia', () => {
  const texto = leer();
  assert.ok(!/  Evaluacion:/.test(texto));
  assert.match(texto, /EVALUACION=eft/);
});
test('las descripciones de la plantilla no llevan dos puntos seguidos de espacio (rompen el YAML)', () => {
  const malas = leer().split('\n').filter((l) => /^\s+Description: .*: /.test(l));
  assert.deepEqual(malas, []);
});
