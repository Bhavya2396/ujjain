/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { useLiveAPIContext } from '../../contexts/LiveAPIContext';
import {
  useSettings,
  useLogStore,
  useUI,
  ConversationTurn
} from '@/lib/state';

export default function TranscriptionLog() {
  // FIX: Destructure both client and setConfig from context.
  const { client, setConfig } = useLiveAPIContext();
  const { systemPrompt, voice } = useSettings();
  const turns = useLogStore(state => state.turns);
  const { showSystemMessages } = useUI();
  const isAwaitingFunctionResponse = useLogStore(state => state.isAwaitingFunctionResponse);
  const scrollRef = useRef<HTMLDivElement>(null);

  const displayedTurns = showSystemMessages
    ? turns
    : turns.filter(turn => turn.role !== 'system');

  // Set the configuration for the Live API
  useEffect(() => {
    const config: any = {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      systemInstruction: { parts: [{ text: systemPrompt }] },
      tools: [{
        functionDeclarations: [
            { name: 'simulateCrowdSurge', description: 'Simulates a crowd surge at a specified location.', parameters: { type: 'OBJECT', properties: { locationName: { type: 'STRING' }, intensity: { type: 'STRING', enum: ['low', 'medium', 'high'] } }, required: ['locationName', 'intensity'] } },
            { name: 'drawEvacuationRoute', description: 'Draws a route on the map.', parameters: { type: 'OBJECT', properties: { startLocation: { type: 'STRING' }, endLocation: { type: 'STRING' }, routeType: { type: 'STRING', enum: ['evacuation', 'ambulance', 'vvip'] } }, required: ['startLocation', 'endLocation', 'routeType'] } },
            { name: 'clearMapOverlays', description: 'Clears all overlays from the map.' }
        ]
      }],
    };
    // FIX: Call setConfig from the context instead of the non-existent client.setConfig.
    setConfig(config);
  }, [setConfig, systemPrompt, voice]);

  useEffect(() => {
    const { addTurn, updateLastTurn } = useLogStore.getState();

    const handleTranscription = (role: 'user' | 'agent') => (text: string, isFinal: boolean) => {
      const turns = useLogStore.getState().turns;
      const last = turns[turns.length - 1];
      if (last && last.role === role && !last.isFinal) {
        updateLastTurn({ text: last.text + text, isFinal });
      } else {
        addTurn({ role, text, isFinal });
      }
    };

    const handleInputTranscription = handleTranscription('user');
    const handleOutputTranscription = handleTranscription('agent');

    const handleTurnComplete = () => {
      const turns = useLogStore.getState().turns;
      const last = turns[turns.length - 1];
      if (last && !last.isFinal) {
        updateLastTurn({ isFinal: true });
      }
    };

    client.on('inputTranscription', handleInputTranscription);
    client.on('outputTranscription', handleOutputTranscription);
    client.on('turncomplete', handleTurnComplete);
    client.on('generationcomplete', handleTurnComplete);

    return () => {
      client.off('inputTranscription', handleInputTranscription);
      client.off('outputTranscription', handleOutputTranscription);
      client.off('turncomplete', handleTurnComplete);
      client.off('generationcomplete', handleTurnComplete);
    };
  }, [client]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns, isAwaitingFunctionResponse]);

  return (
      <div className="transcription-view" ref={scrollRef}>
        {displayedTurns.map((t, index) => (
          <div
            key={`${t.timestamp.toISOString()}-${index}`}
            className={`transcription-entry ${t.role} ${!t.isFinal ? 'interim' : ''}`}
          >
            {t.role !== 'system' && (
              <div className="avatar">
                <span className="icon">{t.role === 'user' ? 'person' : 'support_agent'}</span>
              </div>
            )}
            <div className={t.role === 'system' ? '' : 'message-bubble'}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{t.text}</ReactMarkdown>
            </div>
          </div>
        ))}
        {isAwaitingFunctionResponse && (
          <div className="transcription-entry agent">
             <div className="avatar"><span className="icon">support_agent</span></div>
             <div className="message-bubble">Executing command...</div>
          </div>
        )}
      </div>
  );
}