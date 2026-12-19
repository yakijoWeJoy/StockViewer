function Loading({ message = 'רגע, טוען...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="text-5xl animate-bounce">📈</div>
      <p className="mt-4 text-gray-600">{message}</p>
    </div>
  );
}

export default Loading;
