export function DialogBox({ reader, readerRef, bulleRef, onAdvance }) {
  return (
    <div
      id="reader"
      tabIndex={-1}
      hidden={!reader}
      ref={readerRef}
      onPointerDown={e => {
        e.preventDefault();
        e.stopPropagation();
        onAdvance();
      }}
    >
      <div id="bulle" role="dialog" aria-label="Plaque" ref={bulleRef}>
        <p aria-hidden="true">
          <span id="shown">{reader ? reader.shown : ''}</span>
          <span id="rest">{reader ? reader.rest : ''}</span>
        </p>
        <span id="sr" className="sr" aria-live="polite">{reader ? reader.full : ''}</span>
        <div className="foot">
          <span id="dots">
            {reader
              ? Array.from({ length: reader.total }, (_, i) => (
                <i key={i} className={i === reader.page ? 'on' : undefined} />
              ))
              : null}
          </span>
          <span id="next">{reader ? (reader.last ? 'Touche pour fermer ✕' : 'Touche pour la suite ▸') : ''}</span>
        </div>
      </div>
    </div>
  );
}
