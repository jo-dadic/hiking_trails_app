class TrailComment {
  const TrailComment({
    required this.id,
    required this.author,
    required this.content,
    this.createdAt,
  });

  final int id;
  final String author;
  final String content;
  final DateTime? createdAt;

  factory TrailComment.fromJson(Map<String, dynamic> json) => TrailComment(
    id: json['id'] as int,
    author: json['author'] as String,
    content: json['content'] as String,
    createdAt: json['createdAt'] == null
        ? null
        : DateTime.parse(json['createdAt'] as String),
  );
}
