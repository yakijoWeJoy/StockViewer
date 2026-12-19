// Keeps numbers, signs and percents in the right order inside right-to-left text
function Num({ children, className = '' }) {
  return (
    <bdi dir="ltr" className={`inline-block ${className}`}>
      {children}
    </bdi>
  );
}

export default Num;
