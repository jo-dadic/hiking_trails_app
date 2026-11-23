class AuthUser {
  const AuthUser({
    required this.id,
    required this.username,
    required this.email,
    this.createdAt,
  });

  final int id;
  final String username;
  final String email;
  final DateTime? createdAt;

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    return AuthUser(
      id: json['id'] as int,
      username: json['username'] as String,
      email: json['email'] as String,
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
    );
  }
}
