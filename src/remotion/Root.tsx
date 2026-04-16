import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { MainVideo } from './MainVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MockupAnimation"
        component={MainVideo as any}
        durationInFrames={180} // 3 seconds at 60fps
        fps={60}
        width={1080}
        height={1920}
        schema={undefined}
        defaultProps={{
          messages: [],
          theme: {
            backgroundColor: '#ffffff',
            sentBubbleColor: '#2160E8',
            receivedBubbleColor: '#E6E6FA',
            textColorSent: '#ffffff',
            textColorReceived: '#33334d',
            contactName: 'Liam',
          },
          deviceType: 'pixel',
          backgroundImage: null as string | null,
          templateType: 'android-rcs',
          geminiMode: 'none',
        }}
      />
    </>
  );
};

// Register the root component with Remotion
registerRoot(RemotionRoot);