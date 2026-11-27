import update from 'immutability-helper';
import { useState } from 'react';
import { useDrop } from 'react-dnd';
import { Card } from './Card';
import { itemTypes } from './ItemTypes';

const style = {
  width: 400
};

export type ContainerState = {
  cards: any[];
};

type CardType = {
  id: number;
  text: string;
};

const ITEMS = [
  {
    id: 1,
    text: 'Write a cool JS library'
  },
  {
    id: 2,
    text: 'Make it generic enough'
  },
  {
    id: 3,
    text: 'Write README'
  },
  {
    id: 4,
    text: 'Create some examples'
  },
  {
    id: 5,
    text: 'Spam in Twitter and IRC to promote it'
  },
  {
    id: 6,
    text: '???'
  },
  {
    id: 7,
    text: 'PROFIT'
  }
] satisfies CardType[];

export function Container() {
  const [cards, setCards] = useState(ITEMS);
  const [, drop] = useDrop(() => ({ accept: itemTypes.CARD }));

  function findCard(id: string) {
    const card = cards.filter(c => `${c.id}` === id)[0];
    return {
      card,
      index: cards.indexOf(card)
    };
  }

  function moveCard(id: string, atIndex: number) {
    const { card, index } = findCard(id);
    setCards(
      update(cards, {
        $splice: [
          [index, 1],
          [atIndex, 0, card]
        ]
      })
    );
  }

  return (
    <div
      ref={ref => {
        drop(ref);
      }}
      style={style}
    >
      {cards.map(card => (
        <Card
          key={card.id}
          id={`${card.id}`}
          text={card.text}
          moveCard={moveCard}
          findCard={findCard}
        />
      ))}
    </div>
  );
}
