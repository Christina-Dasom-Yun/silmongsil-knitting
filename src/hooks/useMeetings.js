import { useState, useEffect } from 'react';
import {
  collection, addDoc, deleteDoc, updateDoc, doc, onSnapshot, query, orderBy, Timestamp
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Firestore에는 UTC 자정 Timestamp로 저장하고, 화면에서는 'YYYY-MM-DD' 문자열로 사용
const toTimestamp = (dateStr) => Timestamp.fromDate(new Date(dateStr));
const toDateStr = (timestamp) => timestamp.toDate().toISOString().slice(0, 10);

export const useMeetings = () => {
  const [meetings, setMeetings] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'meetings'), orderBy('date', 'asc'));
    return onSnapshot(q,
      (snapshot) => {
        setMeetings(snapshot.docs
          .filter(d => d.data().date?.toDate)
          .map(d => ({ ...d.data(), id: d.id, date: toDateStr(d.data().date) })));
      },
      (err) => console.error('[useMeetings] Error:', err)
    );
  }, []);

  const addMeeting = (data) => addDoc(collection(db, 'meetings'), {
    ...data,
    date: toTimestamp(data.date),
    createdAt: Timestamp.now()
  });

  const updateMeeting = (id, data) => updateDoc(doc(db, 'meetings', id), {
    ...data,
    date: toTimestamp(data.date),
    updatedAt: Timestamp.now()
  });

  const deleteMeeting = (id) => deleteDoc(doc(db, 'meetings', id));

  return { meetings, addMeeting, updateMeeting, deleteMeeting };
};
