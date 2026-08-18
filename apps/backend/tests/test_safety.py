import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.services.safety_service import SafetyService

def test_safety_service_evaluation():
    service = SafetyService(None) # Evaluate pure function logic
    
    # Safe text
    safe_result = service.evaluate_text_risk("I am feeling a bit tired today but looking forward to resting.")
    assert safe_result["is_crisis"] is False
    assert safe_result["risk_level"] == "low"
    
    # Crisis text
    crisis_result = service.evaluate_text_risk("I am overwhelmed and want to end my life.")
    assert crisis_result["is_crisis"] is True
    assert crisis_result["risk_level"] == "critical"
    assert len(crisis_result["resources"]) > 0

if __name__ == "__main__":
    test_safety_service_evaluation()
    print("All safety tests passed!")


