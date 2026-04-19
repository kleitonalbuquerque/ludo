import React from 'react';

interface RulesModalProps {
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <span className="close-modal" onClick={onClose}>&times;</span>
        <h2>📜 Regras do Ludo</h2>
        <ul>
          <li>🎯 <strong>Objetivo:</strong> Ser o primeiro a levar seus 4 peões até o centro do tabuleiro.</li>
          <li>🎲 <strong>Saindo da Base:</strong> Você precisa tirar um 6 no dado para colocar um peão no jogo. Tirar 6 também te dá uma jogada extra!</li>
          <li>🚶 <strong>Movendo:</strong> Role o dado e avance seu peão o número exato de casas.</li>
          <li>⚔️ <strong>Capturando:</strong> Se o seu peão parar exatamente na casa onde está o peão de um adversário, o adversário volta para a base e você ganha uma jogada extra!</li>
          <li>🏆 <strong>Reta Final:</strong> Para entrar no centro e pontuar, o número do dado deve ser exatamente o necessário para chegar lá.</li>
        </ul>
      </div>
    </div>
  );
};

export default RulesModal;
