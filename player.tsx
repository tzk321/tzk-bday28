import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player, PlayerRef} from '@remotion/player';
import {Birthday} from './src/Birthday';

const Root: React.FC = () => {
  const ref = React.useRef<PlayerRef>(null);
  React.useEffect(() => {
    (window as any).__player = ref.current;
    (window as any).__seek = (f: number) => {
      ref.current?.seekTo(f);
    };
    (window as any).__ready = true;
  }, []);
  return (
    <Player
      ref={ref}
      component={Birthday}
      durationInFrames={840}
      fps={30}
      compositionWidth={1080}
      compositionHeight={1920}
      controls={false}
      clickToPlay={false}
      doubleClickToFullscreen={false}
      style={{width: 1080, height: 1920}}
    />
  );
};

createRoot(document.getElementById('root')!).render(<Root />);
