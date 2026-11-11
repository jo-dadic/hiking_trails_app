import 'package:flutter/foundation.dart';

import 'mock/mock_trails.dart';
import 'trail.dart';

class TrailsRepository extends ChangeNotifier {
  final List<Trail> _trails = [...mockTrails];

  List<Trail> get trails => List.unmodifiable(_trails);

  Trail? findById(String id) {
    return _trails.where((trail) => trail.id == id).firstOrNull;
  }

  void addTrail(Trail trail) {
    _trails.add(trail);
    notifyListeners();
  }

  void deleteTrail(String id) {
    _trails.removeWhere((trail) => trail.id == id);
    notifyListeners();
  }
}
