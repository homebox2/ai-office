import { useEffect, useRef, useState } from 'react';
import { randomInt, randomPick } from '../lib/randomPick.js';

export function useMemberState(member, onStatusChange, command) {
  const [avatar, setAvatar] = useState(() => member.avatars[0]);
  const [status, setStatus] = useState(() => member.statuses[0]);
  const [quote, setQuote] = useState(() => member.quotes[0]);
  const [progress, setProgress] = useState(0);

  const callbackRef = useRef(onStatusChange);
  useEffect(() => {
    callbackRef.current = onStatusChange;
  }, [onStatusChange]);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => {
        const next = p + randomInt(1, 3);
        return next >= 100 ? 0 : next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let timer;
    const roll = () => {
      const newAvatar = randomPick(member.avatars);
      const newStatus = randomPick(member.statuses);
      const newQuote = randomPick(member.quotes);
      setAvatar(newAvatar);
      setStatus(newStatus);
      setQuote(newQuote);
      if (callbackRef.current) {
        callbackRef.current({
          name: member.name,
          statusLabel: newStatus.label,
          quote: newQuote,
          time: new Date(),
          chainDepth: 0,
        });
      }
      timer = setTimeout(roll, randomInt(4000, 9000));
    };
    timer = setTimeout(roll, randomInt(4000, 9000));
    return () => clearTimeout(timer);
  }, [member]);

  const lastCommandIdRef = useRef(0);
  useEffect(() => {
    if (!command || command.id === lastCommandIdRef.current) return;
    lastCommandIdRef.current = command.id;

    const newAvatar = command.avatar ?? randomPick(member.avatars);
    let newStatus;
    if (command.status) {
      newStatus = member.statuses.find((s) => s.label === command.status) ?? randomPick(member.statuses);
    } else {
      newStatus = randomPick(member.statuses);
    }
    const newQuote = command.quote ?? randomPick(member.quotes);

    setAvatar(newAvatar);
    setStatus(newStatus);
    setQuote(newQuote);

    if (callbackRef.current) {
      callbackRef.current({
        name: member.name,
        statusLabel: newStatus.label,
        quote: newQuote,
        time: new Date(),
        chainDepth: command.chainDepth ?? 0,
      });
    }
  }, [command, member]);

  return { avatar, status, quote, progress };
}
