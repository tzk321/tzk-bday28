import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setConcurrency(2);
Config.setBrowserExecutable('/usr/bin/chromium');
Config.setChromiumOpenGlRenderer('swiftshader');
Config.setEntryPoint('src/index.ts');
