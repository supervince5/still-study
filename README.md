# still

react frontend prototype for a study environment device. fake readings only. no backend or hardware connection.

## run

```sh
npm install
npm run dev
```

open the localhost url printed by vite.

## build

```sh
npm run build
npm run preview
```

## controls

- power: turns the lamp and device display on or off.
- brightness: changes the light strip, cast light and simulated lux.
- light temperature: changes the 3d light color.
- drag the model to orbit. pause or resume automatic rotation.
- presets: everyday, deep focus and wind down.
- demo environment: edit sample temperature and noise readings.
- session timer: start, pause and resume. resets on reload.

the 3d model approximates the supplied device sketch. sample lux uses `80 + brightness * 4` while powered on, and 80 while off. presets and environment labels illustrate the concept; they are not validated recommendations.

react, vite, three.js and lucide. no credentials or sensor data required.
