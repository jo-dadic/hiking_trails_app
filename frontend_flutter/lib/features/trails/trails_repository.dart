import 'package:flutter/foundation.dart';

import 'mock/mock_trails.dart';
import 'difficulty_level.dart';
import 'new_trail.dart';
import 'trail.dart';
import 'trail_details.dart';

class TrailsRepository extends ChangeNotifier {
  final List<TrailDetails> _trails = [...mockTrails];
  int _nextId =
      mockTrails.fold<int>(0, (id, trail) => trail.id > id ? trail.id : id) + 1;

  // Mock lookup data; replace with GET /difficulty-levels when connecting the API.
  final List<DifficultyLevel> difficultyLevels = const [
    DifficultyLevel(id: 1, code: 'easy', label: 'Easy'),
    DifficultyLevel(id: 2, code: 'medium', label: 'Medium'),
    DifficultyLevel(id: 3, code: 'hard', label: 'Hard'),
  ];

  List<Trail> get trails => List.unmodifiable(_trails);

  DifficultyLevel? difficultyById(int id) =>
      difficultyLevels.where((level) => level.id == id).firstOrNull;

  TrailDetails? findById(int id) =>
      _trails.where((trail) => trail.id == id).firstOrNull;

  void addTrail(NewTrail trail, {String? author}) {
    _trails.add(
      TrailDetails(
        id: _nextId++,
        name: trail.name,
        location: trail.location,
        distanceKm: trail.distanceKm,
        durationMinutes: trail.durationMinutes,
        difficultyId: trail.difficultyId,
        elevationGainMeters: trail.elevationGainMeters,
        description: trail.description,
        author: author,
        createdAt: DateTime.now(),
      ),
    );
    notifyListeners();
  }

  void deleteTrail(int id) {
    _trails.removeWhere((trail) => trail.id == id);
    notifyListeners();
  }
}
