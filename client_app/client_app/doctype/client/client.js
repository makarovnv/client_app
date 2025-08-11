frappe.ui.form.on('Client', {
    refresh(frm) {
        // Вызов функции получения адреса
        frm.add_custom_button('Получить адрес', function () {
            frappe.call({
                method: 'client_app.client_app.doctype.client.client.get_address_by_inn',
                args: { inn: frm.doc.inn },
                callback: function (r) {
                    if (r.message) {
                        frm.set_value('address', r.message);
                        frappe.msgprint('Адрес клиента: ' + r.message);
                    }
                }
            });
        });
        
        attach_suggestions_handler(frm, 'inn');
        attach_suggestions_handler(frm, 'nameclient');
        // Обработчик клика вне полей имени, инн, подсказок
        $(document).on('click', function(event) {
            if (!$(event.target).closest('.suggestion-list, input[data-fieldname="inn"], input[data-fieldname="nameclient"]').length) {
                $('.suggestion-list').remove();
            }
        });
    },

});

function attach_suggestions_handler(frm, fieldname) {
    let timer;

    frm.fields_dict[fieldname].$input.on('focus', function () {
        $(this).off('input.suggest') // снимаем старый обработчик, если был
            .on('input.suggest', function () {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    fetch_suggestions(frm, fieldname);
                }, 500); // задержка чтобы часто не спамило
            });
    });
}


function fetch_suggestions(frm, by) {
    const fieldname = (by === "inn") ? "inn" : "nameclient";
    let query = frm.doc[fieldname];

    if (!query || query.length < 3) return;

    frappe.call({
        method: "client_app.client_app.doctype.client.client.dadata_suggest",
        args: { query: query, by: by },
        callback: function(r) {
            if (r.message && r.message.length > 0) {
                show_dropdown(frm, r.message, fieldname);
            }
        }
    });
}


function show_dropdown(frm, suggestions, fieldname) {
    let $input = frm.fields_dict[fieldname].$input;
    let $dropdown = $('<ul class="suggestion-list"></ul>').css({
        position: 'absolute',
        background: '#fff',
        border: '1px solid #ccc',
        maxHeight: 'auto',
        overflowY: 7,
        zIndex: 1,
        width: $input.outerWidth()
    });

    $('.suggestion-list').remove();
    suggestions.forEach(s => {
        let $item = $('<li></li>')
            .text(s.value + " (" + s.inn + ")")
            .css({ padding: '5px', cursor: 'pointer' })
            .on('click', function() {
                frm.set_value("nameclient", s.value);
                frm.set_value("inn", s.inn);
                frm.set_value("kpp", s.kpp);
                // Для заполнения адреса без кнопки ПОлучить адрес раскоментировать строку ниже
                //frm.set_value("address", s.address || "");
                $dropdown.remove();
            });
        $dropdown.append($item);
    });

    $input.after($dropdown);
}
