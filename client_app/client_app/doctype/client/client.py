import frappe
from frappe.model.document import Document
from dadata import Dadata

class Client(Document):
    pass


TOKEN = frappe.get_site_config().get("dadata_api_key")
if not TOKEN:
    frappe.throw("Dadata API key not found in site_config.json")

dadata = Dadata(TOKEN)

@frappe.whitelist()
def get_address_by_inn(inn):
    """Возвращает адрес организации по ИНН"""

    try:
        response = dadata.find_by_id("party", inn)[0]
        if response and "data" in response and "address" in response["data"]:
            return response["data"]["address"]["unrestricted_value"]
    except Exception as e:
        frappe.log_error(f"DaData error in get_address_by_inn: {str(e)}")

    return None


@frappe.whitelist()
def dadata_suggest(query):
    """Возвращает список подсказок по названию или ИНН"""
    try:
        suggestions = dadata.suggest("party", query)
        result = []
        for s in suggestions:
            data = s.get("data", {})
            result.append({
                "value": s.get("value"),
                "inn": data.get("inn"),
                "kpp": data.get("kpp"),
                "address": data.get("address", {}).get("unrestricted_value")
            })
        return result
    except Exception as e:
        frappe.log_error(f"DaData error in dadata_suggest: {str(e)}")
        return []
