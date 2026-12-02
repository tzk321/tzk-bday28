import React from 'react';
import {Composition} from 'remotion';
import {Birthday} from './Birthday';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Birthday"
      component={Birthday}
      durationInFrames={840}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
