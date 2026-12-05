class AuthUser {
  final String uid;
  final String? email;
  final String? displayName;
  final bool isGuest;

  const AuthUser({
    required this.uid,
    this.email,
    this.displayName,
    this.isGuest = false,
  });
}

abstract class AuthRepository {
  /// Stream of authentication state changes
  Stream<AuthUser?> authStateChanges();

  /// Current user
  AuthUser? get currentUser;

  /// Sign in with email and password
  Future<AuthUser> signInWithEmail(String email, String password);

  /// Sign up with email and password
  Future<AuthUser> signUpWithEmail(String email, String password);

  /// Sign in with Google (verified by Google and exchanged for a Firebase session)
  Future<AuthUser> signInWithGoogle();

  /// Continue without account (Guest mode)
  Future<AuthUser> continueAsGuest();

  /// Sign out
  Future<void> signOut();

  /// Permanent in-app account deletion: server data (history, profile, login) first, then local
  /// content and sign-out. Throws [AppFailure] when the server could not delete the account.
  Future<void> deleteAccount();
}
