const WORDS = ['K-POP', 'JAZZ', 'HIP-HOP', 'HOUSE', 'POPPING', 'LOCKING', 'WAACKING', 'BREAKING', 'URBAN', 'KRUMP'];

/** 底部倾斜黑胶带跑马灯 */
export default function Tape({ slim = false }: { slim?: boolean }) {
  return (
    <div className={`tape${slim ? ' tape-slim' : ''}`} aria-hidden="true">
      <div className="tape-track">
        {[0, 1].map((group) => (
          <div className="tape-group" key={group}>
            {WORDS.map((word) => (
              <span className="tape-item" key={word}>
                <i>✦</i>
                {word}
              </span>
            ))}
            <span className="tape-item tape-item-cn">
              <i>✦</i>测测你的舞魂是什么味儿<i>✦</i>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
