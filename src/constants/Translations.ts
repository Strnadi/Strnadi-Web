export const translations = {
  'cs-CZ': {
    lang_name: '🇨🇿 Čeština',
    project_name: 'Nářečí českých strnadů',
    project_description:
      'Projekt občanské vědy zaměřený na studium rozmanitosti ptačího zpěvu. Nahráváním zpěvu strnadů obecných po celém Česku můžete přispět k poznání, jak se v krajině udržují ptačí nářečí.',
    project_description_short: 'Projekt občanské vědy',
    development:
      'Web i aplikace stále procházejí velmi bouřlivým vývojem. Za chyby se omlouváme. Těšte se na časté aktualizace a vylepšování.',

    loading: 'Načítání',
    not_found: 'Nenalezeno',
    empty: 'Zatím zde nic není.',

    labels: {
      password: 'Heslo',
      email: 'E-mail',
      language: 'Jazyk',
      title: 'Název',
      description: 'Popis',
      categories: 'Kategorie',
      name: 'Jméno',
      surname: 'Příjmení',
      nickname: 'Přezdívka',
      nickname_optional: 'Přezdívka (nepovinné)',
      postal_code: 'PSČ',
      city: 'Město',
      note: 'Poznámka',
      note_post: 'Poznámka po nahrání',
      birds_count: 'Odhadovaný počet strnadů',
      password_confirm: 'Heslo znovu',
      user: 'Uživatel'
    },

    placeholders: {
      email: 'E-mail',
      password: 'Heslo',
      title: 'Nadpis',
      description: 'Popis',
      name: 'Jméno',
      surname: 'Příjmení',
      nickname: 'Přezdívka',
      postal_code: 'PSČ',
      city: 'Obec, město'
    },

    app: {
      qr_code:
        'Toto je "chytrý" QR kód, který vás přesměruje přímo na ten správný obchod s aplikacemi pro vaši platformu.',
      google_play:
        'Na obchodě Google Play se aplikace jmenuje Strnadi a je v předběžném přístupu.',
      apple: 'V App Storu je aplikace dostupná pod jménem Strnadi.',
      development:
        'Aplikace, stejně jako web, stále prochází velmi bouřlivým vývojem. Za chyby se omlouváme. Těšte se na časté aktualizace a vylepšování.'
    },

    buttons: {
      show_more: 'Zobrazit více',
      show_less: 'Zobrazit méně',
      enter: 'Vstoupit',
      app: 'Stáhnout aplikaci',
      contacts: 'Kontakty',
      supporters: 'Projekt podporují',
      about_us: 'O týmu',
      login: 'Přihlásit se',
      logging_in: 'Přihlašování…',
      register: 'Registrovat se',
      continue_google: 'Pokračovat přes Google',
      continue_apple: 'Pokračovat přes Apple',
      back: 'Zpět',
      forgotten_password: 'Zapomenuté heslo',
      save: 'Uložit',
      cancel: 'Zrušit',
      delete: 'Smazat',
      restore: 'Obnovit',
      remove: 'Odebrat',
      logout: 'Odhlásit se',
      close: 'Zavřít',
      retry: 'Zkusit znovu',
      resend_verification: 'Odeslat ověřovací e-mail',
      send_code: 'Odeslat kód',
      back_to_app: 'Zpět do aplikace',
      complete_registration: 'Dokončit registraci',
      download_selected: 'Stáhnout vybrané',
      change_password: 'Změnit heslo',
      go_home: 'Přejít domů',
      delete_account: 'Smazat účet',
      add: 'Přidat',
      next: 'Další',
      edit: 'Upravit',
      view: 'Zobrazit'
    },

    login: {
      title: 'Přihlášení',
      error: 'Chyba:',
      loading: 'Načítání...'
    },

    errors: {
      recordings: {
        loading: 'Nepodařilo se načíst nahrávky.',
        loading_single: 'Nelze získat nahrávku.',
        delete_failed: 'Nepodařilo se smazat nahrávku.',
        update_failed: 'Nepodařilo se uložit změny.'
      },

      auth: {
        not_logged_in: 'Nejste přihlášeni.',
        forbidden: 'K této sekci nemáte oprávnění.'
      },

      location: 'Nepodařilo se načíst umístění.'
    },

    common: {
      or: 'Nebo',
      error_prefix: 'Chyba:',
      ok: 'OK',
      irreversible_action: 'Tato akce je nevratná.',
      buttons: {
        resume: 'Pokračovat',
        play: 'Přehrát',
        pause: 'Pozastavit',
        stop: 'Zastavit',
        rewind: 'Přehrát znovu'
      },
      playback_options: {
        play_in_viewport_only: 'Přehrát jen v zobrazené oblasti',
        play_in_selection_only: 'Přehrát jen v vybrané oblasti',
        loop_playback: 'Opakovat',
        auto_scroll: 'Automatický posun',
        pan_scrollbar_label: 'Posun',
        zoom_scrollbar_label: 'Zvětšení'
      }
    },

    states: {
      loading: 'Načítání...',
      saving: 'Ukládání...',
      deleting: 'Mazání...'
    },

    navigation: {
      map: 'Mapa',
      information: 'Informace',
      upload: 'Nahrát',
      app: 'Aplikace',
      account: 'Účet',
      login: 'Přihlásit'
    },

    mobile: {
      shell: { back: 'Zpět', close: 'Zavřít' },
      navigation: { label: 'Hlavní navigace' },
      map_tools: {
        label: 'Nástroje',
        open: 'Otevřít nástroje mapy',
        panel_label: 'Nástroje mapy',
        search: 'Hledat místo…',
        my_location: 'Přejít na moji polohu',
        recordings: 'Zobrazené nahrávky',
        scale: 'Měřítko',
        aerial: 'Letecká mapa',
        grouping: 'Seskupovat body',
        dialect_only: 'Jen nahrávky s dialektem',
        hide_unfinished: 'Skrýt nedokončené nahrávky ostatních',
        legend: 'Otevřít legendu mapy',
        reset: 'Vrátit mapu na území projektu',
        on: 'Zapnuto',
        off: 'Vypnuto',
        filters: {
          all: 'Všechny nahrávky',
          new: 'Jen nové nahrávky',
          old: 'Jen staré nahrávky',
          my: 'Jen moje nahrávky',
          others: 'Jen nahrávky ostatních',
          dialect: 'Jen nahrávky s dialektem'
        }
      },
      dialect_palette: {
        title: 'Vyberte dialekt úseku',
        hint: 'Šipkami vyberte, Enter potvrdí, Escape zruší.',
        unnamed: 'Bez názvu'
      }
    },

    pages: {
      application: {
        title: 'Stažení aplikace',
        how_to_download: 'Jak stáhnout aplikaci?'
      },
      welcome: {
        contacts_heading: 'Kontakty'
      },
      information: {
        title: 'Informace',
        description: 'Přehled článků, návodů a informací o projektu.',
        articles_count: 'článků'
      },
      map: {
        legend: {
          title: 'Nápověda k mapě'
        },
        square: {
          title: 'Čtverec'
        }
      },
      user_profile: {
        title: 'Profil uživatele',
        admin: {
          actions_section: 'Akce',
          delete_account_button: 'Smazat účet'
        },
        details_section: 'Podrobnosti',
        contact_section: 'Kontakt',
        location_label: 'Lokalita',
        role_label: 'Role',
        joined_label: 'Registrován',
        recordings_section: 'Nahrávky',
        achievements_section: 'Získané úspěchy',
        invalid_id: 'Neplatný identifikátor uživatele.'
      },
      not_found: {
        description: 'Tato stránka bohužel nebyla nalezena.'
      }
    },

    upload: {
      title: 'Nahrát',
      login_required: 'Je potřeba se nejdříve přihlásit.',
      drop_files_here: 'Upusťte soubory sem pro nahrání',
      select_or_drag_files: 'Přetáhněte nebo klikněte sem pro vybrání',
      select_multiple_audio: 'jednoho nebo několika zvukových souborů',
      audio_formats: '(.wav, .mp3, .flac, .aac, .ogg)',
      delete: 'Smazat',
      select_or_drag_photos: 'Klikněte nebo přetáhněte fotky z místa dění',
      remove: 'Odebrat',
      location_not_set: 'Poloha zatím neurčena.',
      map_instructions:
        'Klikejte postupně do mapy pro přidání pozic. Zvýrazněná nahrávka je aktuálně vybraná.',
      title_label: 'Titulek',
      note_label: 'Poznámka',
      device_label: 'Nahrávací zařízení',
      bird_count_label: 'Počet strnadů',
      dialects: 'Nářečí',
      parts: 'Části nahrávky',
      confirm_upload_text:
        'Nahrávku jsem zkontroloval(a) a chci ji odeslat do databáze. Jsem si vědom(a) tím, že v ní zůstane i po smazání mého účtu a že smazána bude jen ve vyjimečných případech.',
      uploading: 'Odesílání vaší nahrávky do databáze...',
      uploaded: 'Nahrávka byla úspěšně odeslána.',
      upload_another: 'Nahrát další',
      next: 'Další',
      back: 'Zpět',
      steps: {
        file: 'Soubory',
        location: 'Poloha',
        info: 'Informace o nahrávce',
        photos: 'Fotky',
        submit: 'Odeslat'
      },
      errors: {
        no_valid_files: 'Žádné validní soubory nebyly vybrány.'
      },
      success: {
        queued: 'Nahrávka byla zařazena do fronty.',
        background:
          'Nahrávání probíhá na pozadí. Můžete pokračovat v používání aplikace.',
        track_status: 'Sledujte průběh v horní liště.'
      },
      progress: {
        uploading: 'Nahrávání',
        queued: 'V pořadí',
        error: 'Chyba nahrávání'
      },
      details: {
        heading: 'Detail nahrávky',
        photos_heading: 'Fotografie',
        name_label: 'Název nahrávky',
        name_placeholder: 'Nepojmenovaná nahrávka 1',
        date_label: 'Datum',
        time_label: 'Čas',
        notifications_label: 'Chci dostávat upozornění k této nahrávce',
        confirm_upload_label:
          'Nahrávku jsem zkontroloval(a) a chci ji odeslat do databáze. Jsem si vědom(a) tím, že v ní zůstane i po smazání mého účtu a že smazána bude jen ve vyjimečných případech.',
        comment_label: 'Komentář',
        cta: 'Pokračovat na přidání lokace',
        slider_more: 'více'
      },
      preparing: 'Příprava nahrávky...'
    },

    admin: {
      dashboard: {
        title: 'Správa systému',
        users: 'Správa uživatelů',
        articles: 'Správa informací',
        recordings: 'Správa nahrávek',
        awards: 'Odměny',
        achievments: 'Úspěchy',
        confirmation: 'Potvrzení dialektů'
      },
      users: {
        title: 'Seznam uživatelů',
        search_placeholder: 'Hledat podle jména, e-mailu nebo města',
        count_label: 'Zobrazeno uživatelů:',
        registered_label: 'Registrace',
        deleted_badge: 'Smazaný',
        legacy_badge: 'Původní účet',
        members_title: 'Členové projektu',
        roles_label: 'Role',
        no_roles: 'Bez role',
        remove_member: 'Odebrat z projektu',
        open_administration: 'Otevřít správu uživatelů v Administraci',
        notify: 'Poslat oznámení',
        empty: 'Žádní uživatelé neodpovídají hledání.',
        load_error: 'Seznam uživatelů se nepodařilo načíst.'
      },
      notifications: {
        title: 'Správa oznámení',
        loadingUsers: 'Načítám seznam uživatelů…',
        tabs: {
          search: 'Vyhledávání',
          table: 'Tabulka',
          searchDescription:
            'Rychle přidejte jednotlivé uživatele podle jména, přezdívky, e-mailu nebo města.',
          tableDescription:
            'Pracujte s filtrováním a hromadným výběrem podobně jako v Excelu.'
        },
        recipients: {
          title: 'Vybraní příjemci',
          helper:
            'Přidejte uživatele pomocí vyhledávání nebo tabulky níže. Oznámení se odešle každému vybranému uživateli.',
          clear: 'Vymazat výběr',
          empty: 'Zatím nebyl vybrán žádný uživatel.'
        },
        search: {
          title: 'Vyhledávání',
          inputLabel: 'Hledat uživatele',
          helper:
            'Vyhledává podle jména, příjmení, přezdívky, e-mailu i města.',
          placeholder: 'Zadejte alespoň {count} znaky…',
          minChars: 'Zadejte alespoň {count} znaky pro zobrazení výsledků.',
          limitedResults:
            'Zobrazuji prvních {limit} výsledků. Upřesněte dotaz pro přesnější výběr.',
          noResults: 'Žádní uživatelé neodpovídají dotazu.',
          added: 'Přidáno'
        },
        table: {
          filterLabel: 'Filtrovat tabulku',
          filterPlaceholder: 'Filtr podle ID, jména, e-mailu nebo města',
          clearFilter: 'Vymazat filtr',
          headers: {
            name: 'Jméno',
            registered: 'Registrace',
            email: 'E-mail',
            city: 'Město'
          },
          noMatches: 'Žádní uživatelé neodpovídají aktuálnímu filtru.',
          visibleCountLabel: 'Zobrazeno:',
          selectedCountLabel: 'Vybráno:',
          idLabel: 'ID:'
        },
        filterMenu: {
          triggerLabel: 'Filtrovat nebo seřadit',
          sortTitle: 'Řazení',
          sortAsc: 'A → Z',
          sortAscHint: 'vzestupně',
          sortDesc: 'Z → A',
          sortDescHint: 'sestupně',
          clearSort: 'Vymazat řazení',
          optionsTitle: 'Možnosti filtru',
          clearFilterPrefix: 'Vymazat filtr z',
          textFiltersTitle: 'Textové filtry',
          searchPlaceholder: 'Hledat hodnoty',
          selectAll: '(Vybrat vše)',
          noValues: 'Žádné hodnoty neodpovídají filtrům.'
        },
        content: {
          heading: 'Obsah oznámení',
          titles: {
            cs: 'Titulek (CS)',
            en: 'Titulek (EN)',
            de: 'Titulek (DE)'
          },
          messages: {
            cs: 'Zpráva (CS)',
            en: 'Zpráva (EN)',
            de: 'Zpráva (DE)'
          },
          placeholders: {
            titleCs: 'Např. Novinky v aplikaci',
            titleEn: 'Optional English title',
            titleDe: 'Optional German title',
            messageCs: 'Napište text oznámení pro české uživatele',
            messageEn: 'Optional English message',
            messageDe: 'Optional German message'
          },
          summary: {
            recipients: 'Vybraní příjemci',
            titleReady: 'Titulek vyplněn',
            titleMissing: 'Chybí titulek',
            bodyReady: 'Zpráva vyplněna',
            bodyMissing: 'Chybí text zprávy'
          },
          sendButton: 'Odeslat oznámení',
          sending: 'Odesílám…',
          successMessage: 'Oznámení byla úspěšně odeslána všem příjemcům.',
          errorPrefix: 'Odeslání se nezdařilo.',
          errorUnknown: 'Neznámá chyba při odesílání.',
          defaultHint: 'Oznámení se odešlou každému příjemci zvlášť.'
        },
        errors: {
          loadUsers:
            'Nepodařilo se načíst seznam uživatelů. Zkuste to prosím znovu.'
        }
      },
      achievements: {
        subtitle:
          'Navrhujte SQL úspěchy a spravujte jejich lokalizovaný obsah.',
        list: {
          title: 'Nastavené úspěchy',
          description: 'Zobrazte existující odznaky a jejich udělovací SQL.',
          filterPlaceholder: 'Filtrovat podle názvu nebo části SQL',
          reload: 'Znovu načíst',
          error: 'Úspěchy se nepodařilo načíst.',
          empty: 'Zatím nebyl nastaven žádný úspěch.',
          identifier: 'Úspěch č.',
          openEditor: 'Otevřít v editoru',
          duplicate: 'Duplikovat návrh'
        },
        editor: {
          activeLabel: 'Aktivní editor',
          noEditor: 'Žádný editor',
          newHint: 'Nový koncept úspěchu',
          draftLabel: 'Koncept',
          statusDirty: 'Neuložené změny',
          statusClean: 'Vše uloženo',
          basedOn: 'Vychází z úspěchu č.',
          modeCreate: 'Nový úspěch',
          closeConfirm:
            'Opravdu chcete zavřít tento editor? Neuložené změny budou ztraceny.'
        },
        builder: {
          title: 'SQL editor',
          description: 'Sestavte dotaz pomocí vizuálních bloků.',
          templatesTitle: 'Šablony',
          loadTemplate: 'Načíst šablonu',
          toggleEditors: 'Skrýt/zobrazit editory',
          editorsTitle: 'Editory',
          templateLoaded: 'Šablona byla načtena do aktuálního editoru.',
          saveSuccess: 'Všechny editory byly uloženy do tohoto prohlížeče.',
          noSaved: 'Nenalezeny žádné uložené editory.',
          loadSuccess: 'Editory byly obnoveny z úložiště.'
        },
        tableBuilder: {
          blocklyDescription: 'Návrh dotazu pomocí blokového editoru.',
          tableDescription: 'Tabulkový návrhář podobný Accessu nebo Excelu.',
          modeBlocks: 'Bloky',
          modeTable: 'Tabulka',
          sections: {
            setup: 'Nastavení dotazu',
            surface: 'Návrhová plocha',
            grid: 'Tabulkový návrh'
          },
          settings: {
            baseTable: 'Výchozí tabulka',
            distinct: 'Pouze unikátní řádky',
            distinctHint: 'Vrátí pouze unikátní kombinace sloupců',
            limit: 'Limit (nepovinné)'
          },
          palette: {
            title: 'Dostupné tabulky',
            helper: 'Kliknutím přidáte tabulku na návrhovou plochu.',
            add: 'Přidat tabulku'
          },
          tables: {
            title: 'Tabulky v dotazu',
            description:
              'Zkontrolujte dostupné sloupce před jejich použitím níže.',
            placeholder: 'Přidat tabulku…',
            none: 'Přidejte další tabulku pro zobrazení jejích sloupců.'
          },
          surface: {
            empty: 'Přidejte alespoň jednu tabulku pro tvorbu dotazu.'
          },
          fields: {
            title: 'Návrhová mřížka',
            helper:
              "Do kritérií zadejte i operátor, např. = 'Laptop' nebo > 10.",
            add: 'Přidat sloupec',
            field: 'Pole',
            table: 'Tabulka',
            aggregation: 'Agregace',
            alias: 'Alias',
            aliasPlaceholder: 'Volitelný alias',
            sort: 'Řazení',
            show: 'Zobrazit',
            criteria: 'Kritéria',
            or: 'Nebo',
            criteriaPlaceholder: "např. = 'Laptop' nebo > 5",
            orPlaceholder: 'Alternativní kritérium',
            remove: 'Odebrat'
          },
          joins: {
            title: 'Spojení',
            description: 'Propojte související tabulky podle klíčů.',
            selectType: 'Vyberte typ spojení',
            add: 'Přidat spojení',
            left: 'Z tabulky',
            right: 'Spojit s tabulkou',
            type: 'Typ',
            none: 'Zatím nebylo přidáno žádné spojení.'
          },
          preview: {
            title: 'Náhled SQL',
            description: 'Před použitím si zkontrolujte vygenerovaný dotaz.',
            apply: 'Použít v editoru'
          },
          sort: {
            none: 'Bez řazení',
            asc: 'Vzestupně',
            desc: 'Sestupně'
          },
          previewEmpty: 'Pro náhled vyberte alespoň jeden zobrazený sloupec.',
          applied: 'Dotaz z tabulkového návrháře byl vložen do editoru.'
        },
        schema: {
          title: 'Referenční schéma'
        },
        actions: {
          generate: 'Vygenerovat SQL',
          export: 'Exportovat .sql',
          save: 'Uložit editory',
          load: 'Načíst editory'
        },
        form: {
          sqlLabel: 'Vygenerované SQL',
          badgeLabel: 'Obrázek odznaku',
          badgeHint: 'Ideální je PNG (do 1 MB) s průhledným pozadím.',
          badgePlaceholder: 'Zatím není vybraný žádný obrázek.',
          translationsLabel: 'Lokalizovaný obsah',
          translationTitlePlaceholder: 'Název',
          translationDescriptionPlaceholder: 'Popis',
          submit: 'Vytvořit úspěch',
          create: 'Vytvořit úspěch',
          discard: 'Zahodit změny',
          discardConfirm: 'Opravdu chcete zahodit neuložené změny?',
          missingSql: 'Nejprve vygenerujte SQL.',
          missingImage: 'Vyberte obrázek odznaku.',
          missingContent: 'Vyplňte název a popis ve všech jazycích.',
          missingToken:
            'Pro vytvoření úspěchu se přihlaste jako administrátor.',
          success: 'Úspěch byl úspěšně vytvořen.',
          error: 'Úspěch se nepodařilo vytvořit. Zkuste to prosím znovu.'
        }
      },
      articles: {
        manage_title: 'Správa informací',
        new_title: 'Nový příspěvek',
        edit_title: 'Úprava příspěvku',
        select_categories: 'Vyberte kategorie',
        new_file_suffix: '(nový)',
        new_category: 'Nová kategorie',
        new_article: 'Nový příspěvek',
        categories_title: 'Kategorie',
        posts_title: 'Příspěvky',
        included_articles: 'Zahrnuté příspěvky',
        category_name_label: 'Název kategorie',
        category_rename_hint:
          'Název ani popis kategorie nelze po vytvoření změnit; upravit lze jen zařazené články.',
        category_description_label: 'Popis kategorie',
        edit_category_title: 'Úprava kategorie',
        category_translations: {
          title: 'Překlady kategorie',
          hint: 'API umožňuje překlad jen načíst, upravit nebo smazat podle jeho ID. Nové překlady ani jejich seznam zatím vytvořit ani zobrazit nelze.',
          id_label: 'ID překladu',
          load: 'Načíst',
          invalid_id: 'Zadejte kladné celé číslo.',
          not_found: 'Překlad s tímto ID neexistuje.',
          forbidden: 'Nemáte oprávnění spravovat překlady.',
          other_category: 'Tento překlad patří k jiné kategorii.',
          saved: 'Překlad byl uložen.',
          deleted: 'Překlad byl smazán.',
          delete_prompt: 'Opravdu si přejete tento překlad smazat?'
        },
        delete_category_title: 'Smazání kategorie',
        delete_post_title: 'Smazání příspěvku',
        delete_post_prompt: 'Opravdu si přejete tento příspěvek smazat?',
        leave_dirty_warning:
          'Máte neuložené změny. Opravdu chcete odejít bez uložení?',
        no_articles_in_category: 'Žádné příspěvky v této kategorii',
        uncategorized: {
          title: 'Nezařazené příspěvky',
          description: 'Příspěvky bez kategorie'
        }
      },
      recordings: {
        title: 'Všechny nahrávky',
        total_recordings_label: 'Celkový počet nahrávek:',
        total_parts_label: 'Celkový počet částí:',
        filters_label: 'Filtrování',
        filter_out_confirmed_dialects: 'Skrýt potvrzená nářečí',
        show_deleted: 'Zobrazit smazané nahrávky',
        filter_out_unconfirmed: 'Skrýt nepotvrzené nahrávky',
        filtered_count: 'Zobrazeno nahrávek:',
        download_selected: 'Stáhnout vybrané',
        downloading: 'Stahování...',
        edit_dialects: 'Upravit dialekty',
        part_prefix: 'Část #',
        no_gps_data: '(GPS data chybí)',
        no_parts: 'Tato nahrávka nemá žádné části.',
        alerts: {
          no_part_selected: 'Nebyla vybrána žádná část nahrávky.',
          zip_failed: 'Došlo k chybě při vytváření ZIP souboru.'
        }
      },
      confirmation: {
        title: 'Potvrzení dialektů',
        remaining: 'Zbývá:',
        recording: 'Nahrávka',
        model_prediction: 'Model:',
        user_guess: 'Uživatel:',
        confirm_model: 'Potvrdit model',
        confirm_user: 'Potvrdit uživatele',
        select_dialect: 'Vyberte dialekt',
        confirm: 'Potvrdit',
        skip: 'Přeskočit',
        back: 'Zpět',
        restart: 'Znovu projít',
        confirmed_success: 'Dialekt byl potvrzen.',
        confirmed_error: 'Nepodařilo se potvrdit dialekt.',
        all_confirmed: 'Všechna nářečí jsou potvrzena!',
        review_complete: 'Prehled dokončen.',
        open_editor: 'Otevřít v editoru dialektů',
        all_labels: 'Všechny dialekty',
        keyboard_hints: 'Klávesy: → potvrdit model, ↑ potvrdit uživatele, ← všechny dialekty, ↓ přeskočit, Backspace zpět',
        swipe_hints: 'Swipe vpravo = potvrdit model, nahoru = potvrdit uživatele, vlevo = všechny dialekty'
      }
    },

    recordings: {
      id_prefix: 'Nahrávka ID:',
      status: {
        uploaded: 'Nahráno',
        incomplete: 'Chybí části',
        unconfirmed: 'Neověřeno'
      },
      detail: {
        map_heading: 'Mapa',
        audio_heading: 'Zvuk a spektrogram',
        note_heading: 'Poznámka',
        recording_label: 'Nahrávka',
        birds_short: 'strnadů',
        analysis_label: 'Analýza záznamu',
        about_heading: 'O nahrávce',
        uploaded_by: 'Nahrál(a)',
        location_label: 'Místo nahrávky',
        display_options: 'Možnosti zobrazení',
        hide_unknown: 'Skrýt nedokončená a neznámá nářečí',
        only_representatives: 'Pouze reprezentativní úseky',
        show_song_elements: 'Zobrazit prvky zpěvu nad spektrogramem',
        representative: 'Reprezentativní úsek',
        no_dialects: 'V této nahrávce nejsou zobrazena žádná nářečí.',
        unknown_dialect: 'Neznámé nářečí',
        photo_alt: 'Fotografie místa nahrávky',
        technical_details: 'Technické podrobnosti',
        device_label: 'Zařízení',
        source_label: 'Zdroj',
        source_app: 'Mobilní aplikace',
        source_web: 'Web',
        manage_heading: 'Správa nahrávky',
        location_unavailable: 'Poloha nahrávky není k dispozici.',
        editing_prefix: 'Upravování:',
        fallback_prefix: 'Nahrávka #',
        by_app_suffix: 'přes aplikaci',
        no_note: 'Žádná poznámka.',
        parts_heading: 'Části nahrávky',
        photos_heading: 'Fotografie',
        detected_dialects_heading: 'Detekovaná nářečí',
        edit_dialects_title: 'Upravit dialekty nahrávky',
        edit_recording_title: 'Upravit nahrávku',
        delete_recording_title: 'Smazání nahrávky',
        delete_recording: 'Smazat nahrávku',
        request_delete: 'Požádat o smazání',
        upload_confirmed_label: 'Nahrání ověřeno',
        upload_confirmed_yes: 'Ano',
        upload_confirmed_no: 'Ne',
        not_found: 'Nahrávka nebyla nalezena.',
        model_analysis_heading: 'Analýza modelem',
        model_analysis_part: 'Část',
        model_analysis_unavailable: 'Podrobná analýza není k dispozici.',
        model_analysis_empty: 'Model nahrávku analyzoval a nenašel žádný zpěv.',
        model_analysis_error: 'Analýzu se nepodařilo načíst.',
        model_analysis_unknown_label: 'Bez určení',
        model_analysis_elements: 'Prvky',
        model_analysis_elements_disagree: 'Prvky ukazují na jiné nářečí'
      },
      messages: {
        updated: 'Nahrávka byla upravena.',
        deleted: 'Nahrávka byla smazána.'
      },
      confirm: {
        delete_prompt: 'Opravdu chcete smazat nahrávku',
        delete_permanently: 'Smazat nenávratně (jinak jen skrýt)'
      }
    },

    account: {
      profile: {
        title: 'Můj profil',
        email_verified_badge: 'Ověřený e-mail',
        email_unverified_badge: 'Neověřený e-mail',
        no_location: 'Není uvedeno místo',
        my_recordings: 'Moje nahrávky',
        my_recordings_description: 'Správa a přehled nahraných záznamů',
        achievements: 'Získané úspěchy',
        achievements_description: 'Zobrazit získané úspěchy',
        rewards: 'Získané odměny',
        rewards_description: 'Zobrazit získané odměny',
        personal_data: 'Osobní údaje',
        personal_data_description: 'Úprava osobních informací',
        administration: 'Administrace',
        administration_description: 'Správa systému'
      },
      settings: {
        title: 'Nastavení účtu',
        resend_verification: 'Odeslat znovu ověřovací e-mail',
        delete_account: 'Smazat účet'
      },
      personal_data: {
        title: 'Osobní údaje',
        password_section_title: 'Heslo'
      },
      delete: {
        title: 'Smazání účtu',
        prompt: 'Opravdu si chcete smazat účet? Tuto akci nelze vrátit zpět.',
        confirmation_label:
          'Opravdu si chci smazat účet. Nahrávky zůstávají v databázi.'
      },
      verification: {
        resend_title: 'Znovuodeslání ověřovacího e-mailu'
      },
      return: {
        title: 'Návrat do aplikace',
        message: 'Nyní se můžete bezpečně vrátit zpět do aplikace.',
        auto_close: 'Toto okno se zavře automaticky za'
      },
      my_recordings: {
        title: 'Moje nahrávky'
      },
      consents: {
        title: 'Souhlasy a dokumenty',
        description:
          'Zde najdete podmínky a zásady, které projekt vyžaduje, a svá udělená potvrzení.',
        outstanding_title: 'Vyžaduje váš souhlas',
        outstanding_banner:
          'K dokončení přístupu je potřeba potvrdit povinné dokumenty.',
        accepted_on: 'Potvrzeno',
        revoked_on: 'Odvoláno',
        version_label: 'Verze',
        effective_from: 'Účinné od',
        required_badge: 'Povinné',
        optional_badge: 'Nepovinné',
        accept: 'Souhlasím',
        revoke: 'Odvolat souhlas',
        read: 'Přečíst dokument',
        empty: 'Projekt zatím nevyžaduje žádné dokumenty.',
        load_error: 'Dokumenty se nepodařilo načíst.',
        types: {
          terms: 'Podmínky použití',
          privacy: 'Zásady ochrany osobních údajů',
          processing: 'Zpracování osobních údajů',
          marketing: 'Marketingová sdělení',
          cookies: 'Zásady cookies'
        }
      },

      users: {
        unknown_email: 'Neznámý e-mail',
        unknown_nickname: 'bez přezdívky',
        unknown_city: 'bez města',
        email_verified: 'Ověřený',
        email_unverified: 'Neověřený'
      }
    },

    auth: {
      login: {
        title: 'Přihlášení'
      },
      register: {
        steps: {
          email: 'E-mail',
          personal_info: 'Osobní údaje',
          location: 'Umístění',
          password: 'Heslo',
          confirmation: 'Potvrzení',
          creating_account: 'Vytváření účtu',
          done: 'Hotovo'
        },
        email_exists: {
          prefix:
            'Tento e-mail je již registrován. Pokud si nepamatujete své heslo, můžete si ho',
          link: 'obnovit zde',
          suffix: '.'
        },
        agreement: {
          prefix: 'Zapojením do projektu občanské vědy',
          link: 'souhlasím s podmínkami',
          suffix: '.'
        },
        nickname_hint:
          'Pokud nevyplníte, na webu bude zobrazováno vaše celé jméno.',
        postal_code_hint:
          'Nepovinné; pokud vyplníte, budete dostávat aktuality z vaší lokality.',
        city_hint: 'Nepovinné, bude zobrazováno na vašem profilu.',
        password_hint:
          'Heslo musí mít minimálně 8 znaků, 1 velké písmeno a 1 číslici.',
        password_invalid: 'Heslo nesplňuje požadavky.',
        password_mismatch: 'Hesla nejsou stejná.',
        summary: {
          title: 'Je takto všechno správně?',
          email: 'E-mail:',
          name: 'Jméno:',
          surname: 'Příjmení:',
          nickname: 'Přezdívka:',
          postal_code: 'PSČ:',
          city: 'Město:',
          terms: 'S podmínkami použití souhlasím.'
        },
        status: {
          creating_account_wait: 'Vytváření vašeho účtu, prosím vyčkejte…',
          creating_account: 'Vytváření účtu…',
          success_title: 'Gratulace! Váš účet byl založen.',
          success_message:
            'Na vaši e-mailovou adresu vám krátce přijde odkaz, pomocí kterého si ověříte váš účet.'
        }
      },
      reset_password: {
        title: 'Zapomenuté heslo',
        success: 'E-mail úspěšně odeslán',
        reset_title: 'Reset hesla',
        reset_success: 'Heslo bylo úspěšně změněno.',
        reset_failure: 'Heslo se nepodařilo změnit. Zkuste to prosím znovu.'
      }
    },

    verification: {
      email: {
        success_message: 'Váš e-mail byl úspěšně ověřen.',
        failure_message: 'Váš e-mail se bohužel nepodařilo ověřit.'
      }
    }
  },

  'en-US': {
    lang_name: '🇺🇸 English',
    project_name: "Yellowhammers' Dialects",
    project_description:
      'Citizen science project focused on the diversity of birdsong. By recording yellowhammer songs across the Czech Republic, you can help us understand how bird dialects persist in the landscape.',
    project_description_short: 'Citizen science project',
    development:
      'The website and the app are in heavy development. We apologise for any errors. Expect frequent updates and improvements.',

    loading: 'Loading',
    not_found: 'Not found',
    empty: 'Nothing here yet.',

    labels: {
      password: 'Password',
      email: 'Email',
      language: 'Language',
      title: 'Title',
      description: 'Description',
      categories: 'Categories',
      name: 'First name',
      surname: 'Last name',
      nickname: 'Nickname',
      nickname_optional: 'Nickname (optional)',
      postal_code: 'ZIP code',
      city: 'City',
      note: 'Note',
      note_post: 'Post-upload note',
      birds_count: 'Estimated yellowhammer count',
      password_confirm: 'Repeat password',
      user: 'User'
    },

    placeholders: {
      email: 'Email',
      password: 'Password',
      title: 'Title',
      description: 'Description',
      name: 'First name',
      surname: 'Last name',
      nickname: 'Nickname',
      postal_code: 'ZIP code',
      city: 'Town, city'
    },

    app: {
      qr_code:
        'This is a "smart" QR code that sends you directly to the correct app store for your platform.',
      google_play:
        'On Google Play the app is called Strnadi and is in early access.',
      apple: 'In the App Store the app is available under the name Strnadi.',
      development:
        'The app, just like the website, is in heavy development. We apologise for any errors. Expect frequent updates and improvements.'
    },

    buttons: {
      show_more: 'Show more',
      show_less: 'Show less',
      enter: 'Enter',
      app: 'Download the app',
      contacts: 'Contacts',
      supporters: 'Who supports us',
      about_us: 'About the team',
      login: 'Log in',
      logging_in: 'Signing in…',
      register: 'Register',
      continue_google: 'Continue with Google',
      continue_apple: 'Continue with Apple',
      back: 'Back',
      forgotten_password: 'Forgotten password',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      restore: 'Restore',
      remove: 'Remove',
      logout: 'Log out',
      close: 'Close',
      retry: 'Try again',
      resend_verification: 'Send verification e-mail',
      send_code: 'Send code',
      back_to_app: 'Back to the app',
      complete_registration: 'Complete registration',
      download_selected: 'Download selected',
      change_password: 'Change password',
      go_home: 'Go home',
      delete_account: 'Delete account',
      add: 'Add',
      next: 'Next',
      edit: 'Edit',
      view: 'View'
    },

    login: {
      title: 'Log in',
      error: 'Error:',
      loading: 'Loading...'
    },

    errors: {
      recordings: {
        loading: 'Failed to load recordings.',
        loading_single: 'Failed to load the recording.',
        delete_failed: 'Failed to delete the recording.',
        update_failed: 'Failed to save the changes.'
      },

      auth: {
        not_logged_in: 'You are not logged in.',
        forbidden: 'You do not have permission for this section.'
      },

      location: 'Failed to load location.'
    },

    common: {
      or: 'Or',
      error_prefix: 'Error:',
      ok: 'OK',
      irreversible_action: 'This action cannot be undone.',
      buttons: {
        resume: 'Resume',
        play: 'Play',
        pause: 'Pause',
        stop: 'Stop',
        rewind: 'Rewind'
      },
      playback_options: {
        play_in_viewport_only: 'Play in viewport only',
        play_in_selection_only: 'Play in selection only',
        loop_playback: 'Loop playback',
        auto_scroll: 'Auto scroll',
        pan_scrollbar_label: 'Pan',
        zoom_scrollbar_label: 'Zoom'
      }
    },

    states: {
      loading: 'Loading...',
      saving: 'Saving...',
      deleting: 'Deleting...'
    },

    navigation: {
      map: 'Map',
      information: 'Info',
      upload: 'Upload',
      app: 'App',
      account: 'Account',
      login: 'Login'
    },

    mobile: {
      shell: { back: 'Back', close: 'Close' },
      navigation: { label: 'Main navigation' },
      map_tools: {
        label: 'Tools',
        open: 'Open map tools',
        panel_label: 'Map tools',
        search: 'Search for a place…',
        my_location: 'Go to my location',
        recordings: 'Visible recordings',
        scale: 'Scale',
        aerial: 'Aerial map',
        grouping: 'Group markers',
        dialect_only: 'Recordings with dialect only',
        hide_unfinished: 'Hide other users’ unfinished recordings',
        legend: 'Open map legend',
        reset: 'Reset map to the project area',
        on: 'On',
        off: 'Off',
        filters: {
          all: 'All recordings',
          new: 'New recordings only',
          old: 'Old recordings only',
          my: 'My recordings only',
          others: 'Other users’ recordings only',
          dialect: 'Recordings with dialect only'
        }
      },
      dialect_palette: {
        title: 'Choose a segment dialect',
        hint: 'Use arrow keys, Enter to choose, Escape to cancel.',
        unnamed: 'Unnamed'
      }
    },

    pages: {
      application: {
        title: 'Download the app',
        how_to_download: 'How to download the app?'
      },
      welcome: {
        contacts_heading: 'Contacts'
      },
      information: {
        title: 'Information',
        description: 'Articles, guides and information about the project.',
        articles_count: 'articles'
      },
      map: {
        legend: {
          title: 'Map guide'
        },
        square: {
          title: 'Square'
        }
      },
      user_profile: {
        title: 'User profile',
        admin: {
          actions_section: 'Actions',
          delete_account_button: 'Delete account'
        },
        details_section: 'Details',
        contact_section: 'Contact',
        location_label: 'Location',
        role_label: 'Role',
        joined_label: 'Joined',
        recordings_section: 'Recordings',
        achievements_section: 'Earned achievements',
        invalid_id: 'Invalid user identifier.'
      },
      not_found: {
        description: 'This page could not be found.'
      }
    },

    upload: {
      title: 'Upload',
      login_required: 'You need to log in first.',
      drop_files_here: 'Drop files here to upload',
      select_or_drag_files: 'Drag or click here to select',
      select_multiple_audio: 'one or more audio files',
      audio_formats: '(.wav, .mp3, .flac, .aac, .ogg)',
      delete: 'Delete',
      select_or_drag_photos: 'Click or drag photos from the event location',
      remove: 'Remove',
      location_not_set: 'Location not set yet.',
      map_instructions:
        'Click on the map step by step to add positions.<br> The highlighted recording is currently selected.',
      title_label: 'Title',
      note_label: 'Note',
      device_label: 'Recording device',
      bird_count_label: 'Number of yellowhammers',
      dialects: 'Dialects',
      parts: 'Recording parts',
      confirm_upload_text:
        'I have checked the recording and want to submit it to the<br> database. I am aware that it will remain there even after my<br> account is deleted and will only be removed in exceptional cases.',
      uploading: 'Uploading your recording to the database...',
      uploaded: 'The recording was successfully uploaded.',
      upload_another: 'Upload another',
      next: 'Next',
      back: 'Back',
      steps: {
        file: 'Files',
        location: 'Location',
        info: 'Recording details',
        photos: 'Photos',
        submit: 'Submit'
      },
      errors: {
        no_valid_files: 'No valid files were selected.'
      },
      success: {
        queued: 'The recording was added to the queue.',
        background:
          'Uploading runs in the background. You can continue using the app.',
        track_status: 'Track the progress in the top bar.'
      },
      progress: {
        uploading: 'Uploading',
        queued: 'Queued',
        error: 'Upload error'
      },
      details: {
        heading: 'Recording details',
        photos_heading: 'Photos',
        name_label: 'Recording name',
        name_placeholder: 'Untitled recording 1',
        date_label: 'Date',
        time_label: 'Time',
        notifications_label:
          'I want to receive notifications about this recording',
        confirm_upload_label:
          'I have checked the recording and want to submit it to the database. I am aware that it will remain there even after my<br> account is deleted and will only be removed in exceptional cases.',
        comment_label: 'Comment',
        cta: 'Continue to add location',
        slider_more: 'more'
      },
      preparing: 'Preparing the recording...'
    },

    admin: {
      dashboard: {
        title: 'Admin dashboard',
        users: 'User list',
        articles: 'Article management',
        recordings: 'All recordings',
        awards: 'Awards',
        achievments: 'Achievments',
        confirmation: 'Confirm dialects'
      },
      notifications: {
        title: 'Notifications',
        loadingUsers: 'Loading user list…',
        tabs: {
          search: 'Search',
          table: 'Table',
          searchDescription:
            'Quickly add individual users by name, nickname, email, or city.',
          tableDescription:
            'Work with filtering and bulk selection similar to Excel.'
        },
        recipients: {
          title: 'Selected recipients',
          helper:
            'Add users using the search or table below. Each selected user receives the notification.',
          clear: 'Clear selection',
          empty: 'No users have been selected yet.'
        },
        search: {
          title: 'Search',
          inputLabel: 'Search users',
          helper:
            'Searches by first name, last name, nickname, email, and city.',
          placeholder: 'Enter at least {count} characters…',
          minChars: 'Enter at least {count} characters to show results.',
          limitedResults:
            'Showing the first {limit} results. Refine the query for a more precise selection.',
          noResults: 'No users match the query.',
          added: 'Added'
        },
        table: {
          filterLabel: 'Filter table',
          filterPlaceholder: 'Filter by ID, name, email, or city',
          clearFilter: 'Clear filter',
          headers: {
            name: 'Name',
            registered: 'Registered',
            email: 'Email',
            city: 'City'
          },
          noMatches: 'No users match the current filter.',
          visibleCountLabel: 'Visible:',
          selectedCountLabel: 'Selected:',
          idLabel: 'ID:'
        },
        filterMenu: {
          triggerLabel: 'Filter or sort',
          sortTitle: 'Sort',
          sortAsc: 'A → Z',
          sortAscHint: 'ascending',
          sortDesc: 'Z → A',
          sortDescHint: 'descending',
          clearSort: 'Clear sorting',
          optionsTitle: 'Filter options',
          clearFilterPrefix: 'Clear filter for',
          textFiltersTitle: 'Text filters',
          searchPlaceholder: 'Search values',
          selectAll: '(Select all)',
          noValues: 'No values match the filters.'
        },
        content: {
          heading: 'Notification content',
          titles: {
            cs: 'Title (CS)',
            en: 'Title (EN)',
            de: 'Title (DE)'
          },
          messages: {
            cs: 'Message (CS)',
            en: 'Message (EN)',
            de: 'Message (DE)'
          },
          placeholders: {
            titleCs: 'E.g. App updates',
            titleEn: 'Optional English title',
            titleDe: 'Optional German title',
            messageCs: 'Write the notification text for Czech users',
            messageEn: 'Optional English message',
            messageDe: 'Optional German message'
          },
          summary: {
            recipients: 'Selected recipients',
            titleReady: 'Title filled in',
            titleMissing: 'Title missing',
            bodyReady: 'Message filled in',
            bodyMissing: 'Message missing'
          },
          sendButton: 'Send notification',
          sending: 'Sending…',
          successMessage: 'Notifications were sent to all selected users.',
          errorPrefix: 'Sending failed.',
          errorUnknown: 'Unknown error while sending.',
          defaultHint:
            'Notifications are delivered to each recipient separately.'
        },
        errors: {
          loadUsers: 'Failed to load the user list. Please try again.'
        }
      },
      achievements: {
        subtitle:
          'Design SQL-based achievements and manage their localized content.',
        list: {
          title: 'Configured achievements',
          description: 'Review the existing badges and their awarding SQL.',
          filterPlaceholder: 'Filter by title or SQL fragment',
          reload: 'Reload',
          error: 'Failed to load achievements.',
          empty: 'No achievements have been configured yet.',
          identifier: 'Achievement #',
          openEditor: 'Open in editor',
          duplicate: 'Duplicate draft'
        },
        editor: {
          activeLabel: 'Active editor',
          noEditor: 'No editor selected',
          newHint: 'New achievement draft',
          draftLabel: 'Draft',
          statusDirty: 'Unsaved changes',
          statusClean: 'All changes saved',
          basedOn: 'Based on achievement #',
          modeCreate: 'New achievement',
          closeConfirm: 'Close this editor? Any unsaved changes will be lost.'
        },
        builder: {
          title: 'SQL builder',
          description:
            'Compose achievement queries using drag-and-drop blocks.',
          templatesTitle: 'Templates',
          loadTemplate: 'Load template',
          toggleEditors: 'Toggle editors',
          editorsTitle: 'Editors',
          templateLoaded: 'Template loaded into the current editor.',
          saveSuccess: 'All editors saved to this browser.',
          noSaved: 'No saved editors were found.',
          loadSuccess: 'Editors restored from storage.'
        },
        tableBuilder: {
          blocklyDescription: 'Design the query with the Blockly editor.',
          tableDescription: 'Table-style designer similar to Access or Excel.',
          modeBlocks: 'Blocks',
          modeTable: 'Table grid',
          sections: {
            setup: 'Query setup',
            surface: 'Design surface',
            grid: 'Design grid'
          },
          settings: {
            baseTable: 'Base table',
            distinct: 'Distinct rows',
            distinctHint: 'Returns only unique row combinations',
            limit: 'Limit (optional)'
          },
          palette: {
            title: 'Available tables',
            helper: 'Click a table to add it to the surface.',
            add: 'Add table'
          },
          tables: {
            title: 'Tables in query',
            description: 'Review available columns before using them below.',
            placeholder: 'Add table…',
            none: 'Add another table to inspect its columns.'
          },
          surface: {
            empty: 'Add at least one table to start designing.'
          },
          fields: {
            title: 'Design grid',
            helper:
              "Include the operator inside Criteria, e.g. = 'Laptop' or > 10.",
            add: 'Add field',
            field: 'Field',
            table: 'Table',
            aggregation: 'Aggregation',
            alias: 'Alias',
            aliasPlaceholder: 'Optional alias',
            sort: 'Sort',
            show: 'Show',
            criteria: 'Criteria',
            or: 'Or',
            criteriaPlaceholder: "e.g. = 'Laptop' or > 5",
            orPlaceholder: 'Alternate criteria',
            remove: 'Remove'
          },
          joins: {
            title: 'Joins',
            description: 'Link related tables by their key columns.',
            selectType: 'Select join type',
            add: 'Add join',
            left: 'From table',
            right: 'Join table',
            type: 'Type',
            none: 'No joins have been added yet.'
          },
          preview: {
            title: 'SQL preview',
            description: 'Review the generated query before applying it.',
            apply: 'Use in editor'
          },
          sort: {
            none: 'No sort',
            asc: 'Ascending',
            desc: 'Descending'
          },
          previewEmpty: 'Configure at least one visible field to preview SQL.',
          applied: 'Table-builder SQL copied to the editor.'
        },
        schema: {
          title: 'Schema reference'
        },
        actions: {
          generate: 'Generate SQL',
          export: 'Export .sql',
          save: 'Save editors',
          load: 'Load editors'
        },
        form: {
          sqlLabel: 'Generated SQL',
          badgeLabel: 'Badge image',
          badgeHint:
            'PNG (up to 1 MB) with a transparent background works best.',
          badgePlaceholder: 'No badge selected yet.',
          translationsLabel: 'Localized content',
          translationTitlePlaceholder: 'Title',
          translationDescriptionPlaceholder: 'Description',
          submit: 'Create achievement',
          create: 'Create achievement',
          discard: 'Discard changes',
          discardConfirm: 'Discard all unsaved changes?',
          missingSql: 'Generate SQL before creating an achievement.',
          missingImage: 'Select a badge image.',
          missingContent: 'Fill in title and description for all languages.',
          missingToken: 'Sign in as an administrator to create achievements.',
          success: 'Achievement created successfully.',
          error: 'Failed to create the achievement. Please try again.'
        }
      },
      users: {
        title: 'User list',
        search_placeholder: 'Search by name, e-mail, or city',
        count_label: 'Users shown:',
        registered_label: 'Registered',
        deleted_badge: 'Deleted',
        legacy_badge: 'Legacy account',
        members_title: 'Project members',
        roles_label: 'Roles',
        no_roles: 'No role',
        remove_member: 'Remove from project',
        open_administration: 'Open user management in Administration',
        notify: 'Send notification',
        empty: 'No users match the search.',
        load_error: 'The user list could not be loaded.'
      },
      articles: {
        manage_title: 'Information management',
        new_title: 'New article',
        edit_title: 'Edit article',
        select_categories: 'Select categories',
        new_file_suffix: '(new)',
        new_category: 'New category',
        new_article: 'New article',
        categories_title: 'Categories',
        posts_title: 'Articles',
        included_articles: 'Included articles',
        category_name_label: 'Category title',
        category_rename_hint:
          'A category\'s name and label cannot be changed after it is created; only its articles can.',
        category_description_label: 'Category description',
        edit_category_title: 'Edit category',
        category_translations: {
          title: 'Category translations',
          hint: 'The API can only load, edit or delete a translation by its ID. Creating new translations or listing them is not possible yet.',
          id_label: 'Translation ID',
          load: 'Load',
          invalid_id: 'Enter a positive whole number.',
          not_found: 'No translation with this ID exists.',
          forbidden: 'You are not allowed to manage translations.',
          other_category: 'This translation belongs to a different category.',
          saved: 'The translation has been saved.',
          deleted: 'The translation has been deleted.',
          delete_prompt: 'Do you really want to delete this translation?'
        },
        delete_category_title: 'Delete category',
        delete_post_title: 'Delete article',
        delete_post_prompt: 'Do you really want to delete this article?',
        leave_dirty_warning:
          'You have unsaved changes. Leave this page without saving?',
        no_articles_in_category: 'No articles in this category',
        uncategorized: {
          title: 'Uncategorized articles',
          description: 'Articles without a category'
        }
      },
      recordings: {
        title: 'All recordings',
        total_recordings_label: 'Total number of recordings:',
        total_parts_label: 'Total number of parts:',
        filters_label: 'Filters',
        filter_out_confirmed_dialects: 'Hide confirmed dialects',
        show_deleted: 'Show deleted recordings',
        filter_out_unconfirmed: 'Hide unconfirmed recordings',
        filtered_count: 'Recordings shown:',
        download_selected: 'Download selected',
        downloading: 'Downloading...',
        edit_dialects: 'Edit dialects',
        part_prefix: 'Part #',
        no_gps_data: '(Missing GPS data)',
        no_parts: 'This recording has no parts.',
        alerts: {
          no_part_selected: 'No recording part was selected.',
          zip_failed: 'An error occurred while creating the ZIP file.'
        }
      },
      confirmation: {
        title: 'Confirm dialects',
        remaining: 'Remaining:',
        recording: 'Recording',
        model_prediction: 'Model:',
        user_guess: 'User:',
        confirm_model: 'Confirm model',
        confirm_user: 'Confirm user',
        select_dialect: 'Select dialect',
        confirm: 'Confirm',
        skip: 'Skip',
        back: 'Back',
        restart: 'Review again',
        confirmed_success: 'Dialect confirmed.',
        confirmed_error: 'Failed to confirm dialect.',
        all_confirmed: 'All dialects are confirmed!',
        review_complete: 'Review complete.',
        open_editor: 'Open in dialect editor',
        all_labels: 'All dialects',
        keyboard_hints: 'Keys: → confirm model, ↑ confirm user, ← all dialects, ↓ skip, Backspace back',
        swipe_hints: 'Swipe right = confirm model, up = confirm user, left = all dialects'
      }
    },

    recordings: {
      id_prefix: 'Recording ID:',
      status: {
        uploaded: 'Uploaded',
        incomplete: 'Parts missing',
        unconfirmed: 'Unverified'
      },
      detail: {
        map_heading: 'Map',
        audio_heading: 'Audio and spectrogram',
        note_heading: 'Note',
        recording_label: 'Recording',
        birds_short: 'yellowhammers',
        analysis_label: 'Recording analysis',
        about_heading: 'About this recording',
        uploaded_by: 'Uploaded by',
        location_label: 'Recording location',
        display_options: 'Display options',
        hide_unknown: 'Hide unfinished and unknown dialects',
        only_representatives: 'Representative segments only',
        show_song_elements: 'Show song elements above the spectrogram',
        representative: 'Representative segment',
        no_dialects: 'No dialects are shown for this recording.',
        unknown_dialect: 'Unknown dialect',
        photo_alt: 'Photo of the recording location',
        technical_details: 'Technical details',
        device_label: 'Device',
        source_label: 'Source',
        source_app: 'Mobile app',
        source_web: 'Web',
        manage_heading: 'Manage recording',
        location_unavailable: 'The recording location is not available.',
        editing_prefix: 'Editing:',
        fallback_prefix: 'Recording #',
        by_app_suffix: 'via the app',
        no_note: 'No note.',
        parts_heading: 'Recording parts',
        photos_heading: 'Photos',
        detected_dialects_heading: 'Detected dialects',
        edit_dialects_title: 'Edit recording dialects',
        edit_recording_title: 'Edit recording',
        delete_recording_title: 'Delete recording',
        delete_recording: 'Delete recording',
        request_delete: 'Request deletion',
        upload_confirmed_label: 'Upload verified',
        upload_confirmed_yes: 'Yes',
        upload_confirmed_no: 'No',
        not_found: 'Recording not found.',
        model_analysis_heading: 'Model analysis',
        model_analysis_part: 'Part',
        model_analysis_unavailable: 'Detailed analysis is not available.',
        model_analysis_empty:
          'The model analysed this recording and found no song.',
        model_analysis_error: 'The analysis could not be loaded.',
        model_analysis_unknown_label: 'Unlabelled',
        model_analysis_elements: 'Elements',
        model_analysis_elements_disagree:
          'Elements point to a different dialect'
      },
      messages: {
        updated: 'Recording was updated.',
        deleted: 'Recording was deleted.'
      },
      confirm: {
        delete_prompt: 'Do you really want to delete the recording',
        delete_permanently: 'Delete permanently (otherwise only hidden)'
      }
    },

    account: {
      profile: {
        title: 'My profile',
        email_verified_badge: 'Verified e-mail',
        email_unverified_badge: 'Unverified e-mail',
        no_location: 'No location provided',
        my_recordings: 'My recordings',
        my_recordings_description: 'Manage and review uploaded entries',
        achievements: 'Achievements',
        achievements_description: 'View achievements',
        rewards: 'Rewards',
        rewards_description: 'View rewards',
        personal_data: 'Personal data',
        personal_data_description: 'Edit personal information',
        administration: 'Administration',
        administration_description: 'System management'
      },
      settings: {
        title: 'Account settings',
        resend_verification: 'Resend verification e-mail',
        delete_account: 'Delete account'
      },
      personal_data: {
        title: 'Personal data',
        password_section_title: 'Password'
      },
      delete: {
        title: 'Delete account',
        prompt:
          'Do you really want to delete your account? This action cannot be undone.',
        confirmation_label:
          'I really want to delete my account. Recordings remain in the database.'
      },
      verification: {
        resend_title: 'Resend verification e-mail'
      },
      return: {
        title: 'Return to the app',
        message: 'You can now safely return to the app.',
        auto_close: 'This window will close automatically in'
      },
      my_recordings: {
        title: 'My recordings'
      },
      consents: {
        title: 'Consents and documents',
        description:
          'The terms and policies this project requires, and the consents you have given.',
        outstanding_title: 'Needs your consent',
        outstanding_banner:
          'Please accept the required documents to restore full access.',
        accepted_on: 'Accepted',
        revoked_on: 'Revoked',
        version_label: 'Version',
        effective_from: 'Effective from',
        required_badge: 'Required',
        optional_badge: 'Optional',
        accept: 'I agree',
        revoke: 'Withdraw consent',
        read: 'Read document',
        empty: 'This project does not require any documents yet.',
        load_error: 'The documents could not be loaded.',
        types: {
          terms: 'Terms of service',
          privacy: 'Privacy policy',
          processing: 'Data processing agreement',
          marketing: 'Marketing consent',
          cookies: 'Cookie policy'
        }
      },

      users: {
        unknown_email: 'Unknown e-mail',
        unknown_nickname: 'no nickname',
        unknown_city: 'no city',
        email_verified: 'Verified',
        email_unverified: 'Unverified'
      }
    },

    auth: {
      login: {
        title: 'Log in'
      },
      register: {
        steps: {
          email: 'E-mail',
          personal_info: 'Personal data',
          location: 'Location',
          password: 'Password',
          confirmation: 'Confirmation',
          creating_account: 'Creating account',
          done: 'Done'
        },
        email_exists: {
          prefix:
            'This e-mail is already registered. If you do not remember your password, you can',
          link: 'reset it here',
          suffix: '.'
        },
        agreement: {
          prefix: 'By joining the citizen-science project',
          link: 'I agree with the terms of use',
          suffix: '.'
        },
        nickname_hint:
          'If you leave it empty, your full name will be shown on the website.',
        postal_code_hint:
          'Optional; if you fill it in, you will receive updates from your area.',
        city_hint: 'Optional, it will be shown on your profile.',
        password_hint:
          'The password must have at least 8 characters, 1 uppercase letter and 1 number.',
        password_invalid: 'The password does not meet the requirements.',
        password_mismatch: 'Passwords do not match.',
        summary: {
          title: 'Does everything look correct?',
          email: 'E-mail:',
          name: 'First name:',
          surname: 'Last name:',
          nickname: 'Nickname:',
          postal_code: 'ZIP code:',
          city: 'City:',
          terms: 'I agree with the terms of use.'
        },
        status: {
          creating_account_wait: 'Creating your account, please wait…',
          creating_account: 'Creating account…',
          success_title: 'Congratulations! Your account has been created.',
          success_message:
            'A link to verify your account will arrive shortly at your e-mail address.'
        }
      },
      reset_password: {
        title: 'Forgotten password',
        success: 'E-mail successfully sent',
        reset_title: 'Reset password',
        reset_success: 'Your password has been successfully changed.',
        reset_failure: 'We could not change your password. Please try again.'
      }
    },

    verification: {
      email: {
        success_message: 'Your e-mail has been successfully verified.',
        failure_message: 'Unfortunately, your e-mail could not be verified.'
      }
    }
  },

  'de-DE': {
    lang_name: '🇩🇪 Deutsch',
    project_name: 'Dialekte der Goldammer',
    project_description:
      'Bürgerwissenschaftliches Projekt zur Erforschung der Vielfalt des Vogelgesangs. Durch die Aufnahme von Goldammerngesängen in der ganzen Tschechischen Republik können Sie dazu beitragen, zu verstehen, wie sich Vogeldialekte in der Landschaft erhalten.',
    project_description_short: 'Citizen-Science-Projekt',
    development:
      'Die Website und die App befinden sich in starker Entwicklung. Wir entschuldigen uns für eventuelle Fehler. Erwarten Sie häufige Updates und Verbesserungen.',

    loading: 'Wird geladen',
    not_found: 'Nicht gefunden',
    empty: 'Hier ist noch nichts.',

    labels: {
      password: 'Passwort',
      email: 'E-Mail',
      language: 'Sprache',
      title: 'Titel',
      description: 'Beschreibung',
      categories: 'Kategorien',
      name: 'Vorname',
      surname: 'Nachname',
      nickname: 'Spitzname',
      nickname_optional: 'Spitzname (optional)',
      postal_code: 'PLZ',
      city: 'Ort',
      note: 'Notiz',
      note_post: 'Notiz nach dem Upload',
      birds_count: 'Geschätzte Anzahl Goldammern',
      password_confirm: 'Passwort wiederholen',
      user: 'Benutzer'
    },

    placeholders: {
      email: 'E-Mail',
      password: 'Passwort',
      title: 'Titel',
      description: 'Beschreibung',
      name: 'Vorname',
      surname: 'Nachname',
      nickname: 'Spitzname',
      postal_code: 'PLZ',
      city: 'Ort, Stadt'
    },

    app: {
      qr_code:
        'Dies ist ein „intelligenter“ QR-Code, der Sie direkt in den richtigen App-Store für Ihre Plattform weiterleitet.',
      google_play:
        'Im Google Play Store heißt die App Strnadi und befindet sich im Vorabzugang.',
      apple: 'Im App Store ist die App unter dem Namen Strnadi verfügbar.',
      development:
        'Die App befindet sich – genau wie die Website – in intensiver Entwicklung. Wir entschuldigen uns für mögliche Fehler. Freuen Sie sich auf häufige Updates und Verbesserungen.'
    },

    buttons: {
      show_more: 'Mehr anzeigen',
      show_less: 'Weniger anzeigen',
      enter: 'Eintreten',
      app: 'App herunterladen',
      contacts: 'Kontakte',
      supporters: 'Wer uns unterstützt',
      about_us: 'Über das Team',
      login: 'Anmelden',
      logging_in: 'Anmeldung läuft…',
      register: 'Registrieren',
      continue_google: 'Mit Google fortfahren',
      continue_apple: 'Mit Apple fortfahren',
      back: 'Zurück',
      forgotten_password: 'Passwort vergessen',
      save: 'Speichern',
      cancel: 'Abbrechen',
      delete: 'Löschen',
      restore: 'Wiederherstellen',
      remove: 'Entfernen',
      logout: 'Abmelden',
      close: 'Schließen',
      retry: 'Erneut versuchen',
      resend_verification: 'Bestätigungs-E-Mail senden',
      send_code: 'Code senden',
      back_to_app: 'Zurück zur App',
      complete_registration: 'Registrierung abschließen',
      download_selected: 'Auswahl herunterladen',
      change_password: 'Passwort ändern',
      go_home: 'Zur Startseite',
      delete_account: 'Konto löschen',
      add: 'Hinzufügen',
      next: 'Weiter',
      edit: 'Bearbeiten',
      view: 'Ansehen'
    },

    login: {
      title: 'Anmelden',
      error: 'Fehler:',
      loading: 'Wird geladen...'
    },

    errors: {
      recordings: {
        loading: 'Fehler beim Laden der Aufnahmen.',
        loading_single: 'Aufnahme konnte nicht geladen werden.',
        delete_failed: 'Aufnahme konnte nicht gelöscht werden.',
        update_failed: 'Änderungen konnten nicht gespeichert werden.'
      },

      auth: {
        not_logged_in: 'Sie sind nicht angemeldet.',
        forbidden: 'Sie haben keine Berechtigung für diesen Bereich.'
      },

      location: 'Fehler beim Laden des Standorts.'
    },

    common: {
      or: 'Oder',
      error_prefix: 'Fehler:',
      ok: 'OK',

      buttons: {
        resume: 'Fortsetzen',
        play: 'Wiedergabe',
        pause: 'Pausieren',
        stop: 'Anhalten',
        rewind: 'Zurückspulen'
      },

      irreversible_action: 'Diese Aktion kann nicht rückgängig gemacht werden.',
      playback_options: {
        play_in_viewport_only: 'Nur im sichtbaren Bereich abspielen',
        play_in_selection_only: 'Nur im ausgewählten Bereich abspielen',
        loop_playback: 'Wiederholung abspielen',
        auto_scroll: 'Automatischer Scroll',
        pan_scrollbar_label: 'Pan',
        zoom_scrollbar_label: 'Zoom'
      }
    },

    states: {
      loading: 'Wird geladen...',
      saving: 'Speichern...',
      deleting: 'Löschen...'
    },

    navigation: {
      map: 'Karte',
      information: 'Infos',
      upload: 'Hochladen',
      app: 'App',
      account: 'Konto',
      login: 'Anmelden'
    },

    mobile: {
      shell: { back: 'Zurück', close: 'Schließen' },
      navigation: { label: 'Hauptnavigation' },
      map_tools: {
        label: 'Werkzeuge',
        open: 'Kartenwerkzeuge öffnen',
        panel_label: 'Kartenwerkzeuge',
        search: 'Ort suchen…',
        my_location: 'Zu meinem Standort',
        recordings: 'Sichtbare Aufnahmen',
        scale: 'Maßstab',
        aerial: 'Luftbildkarte',
        grouping: 'Marker gruppieren',
        dialect_only: 'Nur Aufnahmen mit Dialekt',
        hide_unfinished: 'Unfertige Aufnahmen anderer ausblenden',
        legend: 'Kartenlegende öffnen',
        reset: 'Karte auf das Projektgebiet zurücksetzen',
        on: 'An',
        off: 'Aus',
        filters: {
          all: 'Alle Aufnahmen',
          new: 'Nur neue Aufnahmen',
          old: 'Nur alte Aufnahmen',
          my: 'Nur meine Aufnahmen',
          others: 'Nur Aufnahmen anderer',
          dialect: 'Nur Aufnahmen mit Dialekt'
        }
      },
      dialect_palette: {
        title: 'Dialekt für den Abschnitt wählen',
        hint: 'Mit Pfeiltasten wählen, Enter bestätigt, Escape bricht ab.',
        unnamed: 'Ohne Namen'
      }
    },

    pages: {
      application: {
        title: 'App herunterladen',
        how_to_download: 'Wie lade ich die App herunter?'
      },
      welcome: {
        contacts_heading: 'Kontakte'
      },
      information: {
        title: 'Informationen',
        description: 'Artikel, Anleitungen und Informationen zum Projekt.',
        articles_count: 'Artikel'
      },
      map: {
        legend: {
          title: 'Kartenhilfe'
        },
        square: {
          title: 'Quadrat'
        }
      },
      user_profile: {
        title: 'Benutzerprofil',
        admin: {
          actions_section: 'Aktionen',
          delete_account_button: 'Konto löschen'
        },
        details_section: 'Details',
        contact_section: 'Kontakt',
        location_label: 'Ort',
        role_label: 'Rolle',
        joined_label: 'Registriert',
        recordings_section: 'Aufnahmen',
        achievements_section: 'Erhaltene Erfolge',
        invalid_id: 'Ungültige Benutzerkennung.'
      },
      not_found: {
        description: 'Diese Seite wurde leider nicht gefunden.'
      }
    },

    upload: {
      title: 'Hochladen',
      login_required: 'Sie müssen sich zuerst anmelden.',
      drop_files_here: 'Dateien hier ablegen zum Hochladen',
      select_or_drag_files:
        'Ziehen Sie hierher oder klicken Sie hier, um auszuwählen',
      select_multiple_audio: 'eine oder mehrere Audiodateien',
      audio_formats: '(.wav, .mp3, .flac, .aac, .ogg)',
      delete: 'Löschen',
      select_or_drag_photos:
        'Klicken oder ziehen Sie Fotos vom Veranstaltungsort',
      remove: 'Entfernen',
      location_not_set: 'Standort noch nicht festgelegt.',
      map_instructions:
        'Klicken Sie nacheinander auf die Karte, um Positionen hinzuzufügen.<br> Die hervorgehobene Aufnahme ist derzeit ausgewählt.',
      title_label: 'Titel',
      note_label: 'Notiz',
      device_label: 'Aufnahmegerät',
      bird_count_label: 'Anzahl der Goldammern',
      dialects: 'Dialekte',
      parts: 'Aufnahmeteile',
      confirm_upload_text:
        'Ich habe die Aufnahme überprüft und möchte sie in die<br> Datenbank einreichen. Mir ist bewusst, dass sie dort auch nach der Löschung meines<br> Kontos verbleibt und nur in Ausnahmefällen entfernt wird.',
      uploading: 'Ihre Aufnahme wird in die Datenbank hochgeladen...',
      uploaded: 'Die Aufnahme wurde erfolgreich hochgeladen.',
      upload_another: 'Weitere Aufnahme hochladen',
      next: 'Weiter',
      back: 'Zurück',
      steps: {
        file: 'Dateien',
        location: 'Position',
        info: 'Aufnahmedetails',
        photos: 'Fotos',
        submit: 'Senden'
      },
      errors: {
        no_valid_files: 'Es wurden keine gültigen Dateien ausgewählt.'
      },
      success: {
        queued: 'Die Aufnahme wurde zur Warteschlange hinzugefügt.',
        background:
          'Der Upload läuft im Hintergrund. Sie können die App weiter nutzen.',
        track_status: 'Verfolgen Sie den Fortschritt in der oberen Leiste.'
      },
      progress: {
        uploading: 'Wird hochgeladen',
        queued: 'In der Warteschlange',
        error: 'Upload-Fehler'
      },
      details: {
        heading: 'Aufnahmedetails',
        name_label: 'Name der Aufnahme',
        name_placeholder: 'Unbenannte Aufnahme 1',
        date_label: 'Datum',
        time_label: 'Zeit',
        photos_heading: 'Fotografien',
        notifications_label:
          'Ich möchte Benachrichtigungen zu dieser Aufnahme erhalten',
        confirm_upload_label:
          'Ich habe die Aufnahme überprüft und möchte sie in die Datenbank einreichen. Mir ist bewusst, dass sie dort auch nach der Löschung meines Kontos verbleibt und nur in Ausnahmefällen entfernt wird.',
        comment_label: 'Kommentar',
        cta: 'Weiter zur Standortauswahl',
        slider_more: 'mehr'
      },
      preparing: 'Aufnahme wird vorbereitet...'
    },

    admin: {
      dashboard: {
        title: 'Admin-Dashboard',
        users: 'Benutzerliste',
        articles: 'Beitragsverwaltung',
        recordings: 'Alle Aufnahmen',
        awards: 'Preise',
        achievments: 'Erfolge',
        confirmation: 'Dialekte bestätigen'
      },
      notifications: {
        title: 'Benachrichtigungen',
        loadingUsers: 'Benutzerliste wird geladen…',
        tabs: {
          search: 'Suche',
          table: 'Tabelle',
          searchDescription:
            'Fügen Sie einzelne Benutzer schnell nach Name, Spitzname, E-Mail oder Stadt hinzu.',
          tableDescription:
            'Arbeiten Sie mit Filtern und Mehrfachauswahl ähnlich wie in Excel.'
        },
        recipients: {
          title: 'Ausgewählte Empfänger',
          helper:
            'Fügen Sie Benutzer über die Suche oder Tabelle unten hinzu. Jede ausgewählte Person erhält die Benachrichtigung.',
          clear: 'Auswahl löschen',
          empty: 'Es wurden noch keine Benutzer ausgewählt.'
        },
        search: {
          title: 'Suche',
          inputLabel: 'Benutzer suchen',
          helper: 'Sucht nach Vorname, Nachname, Spitzname, E-Mail und Stadt.',
          placeholder: 'Mindestens {count} Zeichen eingeben…',
          minChars:
            'Geben Sie mindestens {count} Zeichen ein, um Ergebnisse anzuzeigen.',
          limitedResults:
            'Es werden die ersten {limit} Ergebnisse angezeigt. Verfeinern Sie die Suche für genauere Ergebnisse.',
          noResults: 'Keine Benutzer entsprechen der Suche.',
          added: 'Hinzugefügt'
        },
        table: {
          filterLabel: 'Tabelle filtern',
          filterPlaceholder: 'Nach ID, Name, E-Mail oder Ort filtern',
          clearFilter: 'Filter löschen',
          headers: {
            name: 'Name',
            registered: 'Registriert',
            email: 'E-Mail',
            city: 'Ort'
          },
          noMatches: 'Keine Benutzer entsprechen dem aktuellen Filter.',
          visibleCountLabel: 'Sichtbar:',
          selectedCountLabel: 'Ausgewählt:',
          idLabel: 'ID:'
        },
        filterMenu: {
          triggerLabel: 'Filtern oder sortieren',
          sortTitle: 'Sortieren',
          sortAsc: 'A → Z',
          sortAscHint: 'aufsteigend',
          sortDesc: 'Z → A',
          sortDescHint: 'absteigend',
          clearSort: 'Sortierung löschen',
          optionsTitle: 'Filteroptionen',
          clearFilterPrefix: 'Filter löschen für',
          textFiltersTitle: 'Textfilter',
          searchPlaceholder: 'Werte suchen',
          selectAll: '(Alle auswählen)',
          noValues: 'Keine Werte entsprechen den Filtern.'
        },
        content: {
          heading: 'Inhalt der Benachrichtigung',
          titles: {
            cs: 'Titel (CS)',
            en: 'Titel (EN)',
            de: 'Titel (DE)'
          },
          messages: {
            cs: 'Nachricht (CS)',
            en: 'Nachricht (EN)',
            de: 'Nachricht (DE)'
          },
          placeholders: {
            titleCs: 'Z. B. Neuigkeiten in der App',
            titleEn: 'Optionaler englischer Titel',
            titleDe: 'Optionaler deutscher Titel',
            messageCs: 'Text für tschechische Nutzer',
            messageEn: 'Optionaler englischer Text',
            messageDe: 'Optionaler deutscher Text'
          },
          summary: {
            recipients: 'Ausgewählte Empfänger',
            titleReady: 'Titel ausgefüllt',
            titleMissing: 'Titel fehlt',
            bodyReady: 'Text ausgefüllt',
            bodyMissing: 'Text fehlt'
          },
          sendButton: 'Benachrichtigung senden',
          sending: 'Senden…',
          successMessage:
            'Benachrichtigungen wurden an alle ausgewählten Benutzer gesendet.',
          errorPrefix: 'Senden fehlgeschlagen.',
          errorUnknown: 'Unbekannter Fehler beim Senden.',
          defaultHint:
            'Benachrichtigungen werden an jeden Empfänger einzeln gesendet.'
        },
        errors: {
          loadUsers:
            'Die Benutzerliste konnte nicht geladen werden. Bitte erneut versuchen.'
        }
      },
      achievements: {
        subtitle:
          'Entwerfen Sie SQL-basierte Erfolge und verwalten Sie deren lokalisierte Inhalte.',
        list: {
          title: 'Konfigurierte Erfolge',
          description:
            'Sehen Sie vorhandene Abzeichen und deren SQL-Bedingungen.',
          filterPlaceholder: 'Nach Titel oder SQL-Fragment filtern',
          reload: 'Aktualisieren',
          error: 'Erfolge konnten nicht geladen werden.',
          empty: 'Es wurden noch keine Erfolge konfiguriert.',
          identifier: 'Erfolg Nr.',
          openEditor: 'Im Editor öffnen',
          duplicate: 'Entwurf duplizieren'
        },
        editor: {
          activeLabel: 'Aktiver Editor',
          noEditor: 'Kein Editor ausgewählt',
          newHint: 'Neuer Erfolgsentwurf',
          draftLabel: 'Entwurf',
          statusDirty: 'Ungespeicherte Änderungen',
          statusClean: 'Alle Änderungen gespeichert',
          basedOn: 'Basiert auf Erfolg Nr.',
          modeCreate: 'Neuer Erfolg',
          closeConfirm:
            'Diesen Editor wirklich schließen? Ungespeicherte Änderungen gehen verloren.'
        },
        builder: {
          title: 'SQL-Editor',
          description:
            'Stellen Sie die Abfrage mit Drag-and-Drop-Blöcken zusammen.',
          templatesTitle: 'Vorlagen',
          loadTemplate: 'Vorlage laden',
          toggleEditors: 'Editoren ein/ausblenden',
          editorsTitle: 'Editoren',
          templateLoaded: 'Vorlage wurde in den aktuellen Editor geladen.',
          saveSuccess: 'Alle Editoren wurden im Browser gespeichert.',
          noSaved: 'Keine gespeicherten Editoren gefunden.',
          loadSuccess: 'Editoren aus dem Speicher wiederhergestellt.'
        },
        tableBuilder: {
          blocklyDescription: 'Entwerfen Sie die Abfrage im Blockly-Editor.',
          tableDescription:
            'Tabellenbasierter Designer ähnlich wie in Access oder Excel.',
          modeBlocks: 'Blöcke',
          modeTable: 'Tabelle',
          sections: {
            setup: 'Abfrageeinstellungen',
            surface: 'Entwurfsfläche',
            grid: 'Tabellenentwurf'
          },
          settings: {
            baseTable: 'Basistabelle',
            distinct: 'Nur eindeutige Zeilen',
            distinctHint: 'Gibt nur eindeutige Zeilenkombinationen zurück',
            limit: 'Limit (optional)'
          },
          palette: {
            title: 'Verfügbare Tabellen',
            helper:
              'Klicken Sie auf eine Tabelle, um sie der Entwurfsfläche hinzuzufügen.',
            add: 'Tabelle hinzufügen'
          },
          tables: {
            title: 'Tabellen in der Abfrage',
            description:
              'Prüfen Sie die verfügbaren Spalten, bevor Sie sie unten nutzen.',
            placeholder: 'Tabelle hinzufügen…',
            none: 'Fügen Sie eine weitere Tabelle hinzu, um ihre Spalten zu sehen.'
          },
          surface: {
            empty:
              'Fügen Sie mindestens eine Tabelle hinzu, um mit dem Entwurf zu beginnen.'
          },
          fields: {
            title: 'Entwurfsraster',
            helper:
              "Geben Sie den Operator direkt in die Kriterien ein, z. B. = 'Laptop' oder > 10.",
            add: 'Feld hinzufügen',
            field: 'Feld',
            table: 'Tabelle',
            aggregation: 'Aggregation',
            alias: 'Alias',
            aliasPlaceholder: 'Optionaler Alias',
            sort: 'Sortierung',
            show: 'Anzeigen',
            criteria: 'Kriterium',
            or: 'Oder',
            criteriaPlaceholder: "z. B. = 'Laptop' oder > 5",
            orPlaceholder: 'Alternatives Kriterium',
            remove: 'Entfernen'
          },
          joins: {
            title: 'Verknüpfungen',
            description:
              'Verknüpfen Sie verwandte Tabellen über ihre Schlüssel.',
            selectType: 'Verknüpfungstyp wählen',
            add: 'Verknüpfung hinzufügen',
            left: 'Aus Tabelle',
            right: 'Mit Tabelle',
            type: 'Typ',
            none: 'Es wurden noch keine Verknüpfungen hinzugefügt.'
          },
          preview: {
            title: 'SQL-Vorschau',
            description:
              'Prüfen Sie die generierte Abfrage, bevor Sie sie übernehmen.',
            apply: 'In Editor übernehmen'
          },
          sort: {
            none: 'Keine Sortierung',
            asc: 'Aufsteigend',
            desc: 'Absteigend'
          },
          previewEmpty:
            'Fügen Sie mindestens ein sichtbares Feld hinzu, um eine Vorschau zu erhalten.',
          applied: 'Die Tabellenabfrage wurde in den Editor kopiert.'
        },
        schema: {
          title: 'Schema-Referenz'
        },
        actions: {
          generate: 'SQL generieren',
          export: '.sql exportieren',
          save: 'Editoren speichern',
          load: 'Editoren laden'
        },
        form: {
          sqlLabel: 'Generiertes SQL',
          badgeLabel: 'Abzeichenbild',
          badgeHint:
            'PNG (bis 1 MB) mit transparentem Hintergrund wird empfohlen.',
          badgePlaceholder: 'Noch kein Bild ausgewählt.',
          translationsLabel: 'Lokalisierte Inhalte',
          translationTitlePlaceholder: 'Titel',
          translationDescriptionPlaceholder: 'Beschreibung',
          submit: 'Erfolg erstellen',
          create: 'Erfolg erstellen',
          discard: 'Änderungen verwerfen',
          discardConfirm: 'Ungespeicherte Änderungen wirklich verwerfen?',
          missingSql: 'Bitte zuerst SQL generieren.',
          missingImage: 'Wählen Sie ein Abzeichenbild aus.',
          missingContent: 'Titel und Beschreibung in allen Sprachen ausfüllen.',
          missingToken:
            'Melden Sie sich als Administrator an, um Erfolge zu erstellen.',
          success: 'Erfolg wurde erstellt.',
          error: 'Erfolg konnte nicht erstellt werden. Bitte erneut versuchen.'
        }
      },
      users: {
        title: 'Benutzerliste',
        search_placeholder: 'Nach Name, E-Mail oder Ort suchen',
        count_label: 'Angezeigte Benutzer:',
        registered_label: 'Registriert',
        deleted_badge: 'Gelöscht',
        legacy_badge: 'Altes Konto',
        members_title: 'Projektmitglieder',
        roles_label: 'Rollen',
        no_roles: 'Keine Rolle',
        remove_member: 'Aus dem Projekt entfernen',
        open_administration: 'Benutzerverwaltung in der Administration öffnen',
        notify: 'Benachrichtigung senden',
        empty: 'Keine Benutzer entsprechen der Suche.',
        load_error: 'Die Benutzerliste konnte nicht geladen werden.'
      },
      articles: {
        manage_title: 'Informationsverwaltung',
        new_title: 'Neuer Beitrag',
        edit_title: 'Beitrag bearbeiten',
        select_categories: 'Kategorien auswählen',
        new_file_suffix: '(neu)',
        new_category: 'Neue Kategorie',
        new_article: 'Neuer Beitrag',
        categories_title: 'Kategorien',
        posts_title: 'Beiträge',
        included_articles: 'Enthaltene Beiträge',
        category_name_label: 'Kategoriename',
        category_rename_hint:
          'Name und Beschriftung einer Kategorie lassen sich nach dem Anlegen nicht mehr ändern; nur ihre Artikel.',
        category_description_label: 'Kategoriebeschreibung',
        edit_category_title: 'Kategorie bearbeiten',
        category_translations: {
          title: 'Kategorieübersetzungen',
          hint: 'Die API kann eine Übersetzung nur anhand ihrer ID laden, bearbeiten oder löschen. Neue Übersetzungen anlegen oder auflisten ist noch nicht möglich.',
          id_label: 'Übersetzungs-ID',
          load: 'Laden',
          invalid_id: 'Geben Sie eine positive ganze Zahl ein.',
          not_found: 'Es gibt keine Übersetzung mit dieser ID.',
          forbidden: 'Sie dürfen keine Übersetzungen verwalten.',
          other_category: 'Diese Übersetzung gehört zu einer anderen Kategorie.',
          saved: 'Die Übersetzung wurde gespeichert.',
          deleted: 'Die Übersetzung wurde gelöscht.',
          delete_prompt: 'Möchten Sie diese Übersetzung wirklich löschen?'
        },
        delete_category_title: 'Kategorie löschen',
        delete_post_title: 'Beitrag löschen',
        delete_post_prompt: 'Möchten Sie diesen Beitrag wirklich löschen?',
        leave_dirty_warning:
          'Sie haben ungespeicherte Änderungen. Seite wirklich ohne Speichern verlassen?',
        no_articles_in_category: 'Keine Beiträge in dieser Kategorie',
        uncategorized: {
          title: 'Nicht zugeordnete Beiträge',
          description: 'Beiträge ohne Kategorie'
        }
      },
      recordings: {
        title: 'Alle Aufnahmen',
        total_recordings_label: 'Gesamtzahl der Aufnahmen:',
        total_parts_label: 'Gesamtzahl der Teile:',
        filters_label: 'Filter',
        filter_out_confirmed_dialects: 'Bestätigte Dialekte ausblenden',
        show_deleted: 'Gelöschte Aufnahmen anzeigen',
        filter_out_unconfirmed: 'Noch nicht bestätigte Aufnahmen ausblenden',
        filtered_count: 'Angezeigte Aufnahmen:',
        download_selected: 'Auswahl herunterladen',
        downloading: 'Herunterladen...',
        edit_dialects: 'Dialekte bearbeiten',
        part_prefix: 'Teil #',
        no_gps_data: '(Keine GPS-Daten)',
        no_parts: 'Diese Aufnahme hat keine Teile.',
        alerts: {
          no_part_selected: 'Es wurde kein Aufnahmeteil ausgewählt.',
          zip_failed: 'Beim Erstellen der ZIP-Datei ist ein Fehler aufgetreten.'
        }
      },
      confirmation: {
        title: 'Dialekte bestätigen',
        remaining: 'Verbleibend:',
        recording: 'Aufnahme',
        model_prediction: 'Modell:',
        user_guess: 'Benutzer:',
        confirm_model: 'Modell bestätigen',
        confirm_user: 'Benutzer bestätigen',
        select_dialect: 'Dialekt auswählen',
        confirm: 'Bestätigen',
        skip: 'Überspringen',
        back: 'Zurück',
        restart: 'Erneut prüfen',
        confirmed_success: 'Dialekt wurde bestätigt.',
        confirmed_error: 'Dialekt konnte nicht bestätigt werden.',
        all_confirmed: 'Alle Dialekte sind bestätigt!',
        review_complete: 'Überprüfung abgeschlossen.',
        open_editor: 'Im Dialekt-Editor öffnen',
        all_labels: 'Alle Dialekte',
        keyboard_hints: 'Tasten: → Modell bestätigen, ↑ Benutzer bestätigen, ← alle Dialekte, ↓ überspringen, Backspace zurück',
        swipe_hints: 'Nach rechts wischen = Modell bestätigen, nach oben = Benutzer bestätigen, nach links = alle Dialekte'
      }
    },

    recordings: {
      id_prefix: 'Aufnahme-ID:',
      status: {
        uploaded: 'Hochgeladen',
        incomplete: 'Teile fehlen',
        unconfirmed: 'Nicht bestätigt'
      },
      detail: {
        map_heading: 'Karte',
        audio_heading: 'Audio und Spektrogramm',
        note_heading: 'Notiz',
        recording_label: 'Aufnahme',
        birds_short: 'Goldammern',
        analysis_label: 'Aufnahmeanalyse',
        about_heading: 'Über diese Aufnahme',
        uploaded_by: 'Hochgeladen von',
        location_label: 'Aufnahmeort',
        display_options: 'Anzeigeoptionen',
        hide_unknown: 'Unfertige und unbekannte Dialekte ausblenden',
        only_representatives: 'Nur repräsentative Abschnitte',
        show_song_elements: 'Gesangselemente über dem Spektrogramm anzeigen',
        representative: 'Repräsentativer Abschnitt',
        no_dialects: 'Für diese Aufnahme werden keine Dialekte angezeigt.',
        unknown_dialect: 'Unbekannter Dialekt',
        photo_alt: 'Foto vom Aufnahmeort',
        technical_details: 'Technische Details',
        device_label: 'Gerät',
        source_label: 'Quelle',
        source_app: 'Mobile App',
        source_web: 'Web',
        manage_heading: 'Aufnahme verwalten',
        location_unavailable: 'Der Aufnahmeort ist nicht verfügbar.',
        editing_prefix: 'Bearbeitung:',
        fallback_prefix: 'Aufnahme #',
        by_app_suffix: 'über die App',
        no_note: 'Keine Notiz.',
        parts_heading: 'Aufnahmeteile',
        photos_heading: 'Fotografien',
        detected_dialects_heading: 'Detektierte Dialekte',
        edit_dialects_title: 'Dialekte der Aufnahme bearbeiten',
        edit_recording_title: 'Aufnahme bearbeiten',
        delete_recording_title: 'Aufnahme löschen',
        delete_recording: 'Aufnahme löschen',
        request_delete: 'Löschung anfordern',
        upload_confirmed_label: 'Upload bestätigt',
        upload_confirmed_yes: 'Ja',
        upload_confirmed_no: 'Nein',
        not_found: 'Aufnahme nicht gefunden.',
        model_analysis_heading: 'Modellanalyse',
        model_analysis_part: 'Teil',
        model_analysis_unavailable:
          'Eine detaillierte Analyse ist nicht verfügbar.',
        model_analysis_empty:
          'Das Modell hat die Aufnahme analysiert und keinen Gesang gefunden.',
        model_analysis_error: 'Die Analyse konnte nicht geladen werden.',
        model_analysis_unknown_label: 'Ohne Zuordnung',
        model_analysis_elements: 'Elemente',
        model_analysis_elements_disagree:
          'Die Elemente deuten auf einen anderen Dialekt hin'
      },
      messages: {
        updated: 'Die Aufnahme wurde aktualisiert.',
        deleted: 'Die Aufnahme wurde gelöscht.'
      },
      confirm: {
        delete_prompt: 'Möchten Sie die Aufnahme wirklich löschen',
        delete_permanently: 'Endgültig löschen (sonst nur ausgeblendet)'
      }
    },

    account: {
      profile: {
        title: 'Mein Profil',
        email_verified_badge: 'E-Mail verifiziert',
        email_unverified_badge: 'E-Mail nicht verifiziert',
        no_location: 'Kein Ort angegeben',
        my_recordings: 'Meine Aufnahmen',
        my_recordings_description:
          'Verwaltung und Übersicht der hochgeladenen Einträge',
        achievements: 'Erreichte Erfolge',
        achievements_description: 'Erfolge anzeigen',
        rewards: 'Erhaltene Belohnungen',
        rewards_description: 'Belohnungen anzeigen',
        personal_data: 'Persönliche Daten',
        personal_data_description: 'Persönliche Informationen bearbeiten',
        administration: 'Administration',
        administration_description: 'Systemverwaltung'
      },
      settings: {
        title: 'Kontoeinstellungen',
        resend_verification: 'Bestätigungs-E-Mail erneut senden',
        delete_account: 'Konto löschen'
      },
      personal_data: {
        title: 'Persönliche Daten',
        password_section_title: 'Passwort'
      },
      delete: {
        title: 'Konto löschen',
        prompt:
          'Möchten Sie Ihr Konto wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
        confirmation_label:
          'Ich möchte mein Konto wirklich löschen. Die Aufnahmen bleiben in der Datenbank.'
      },
      verification: {
        resend_title: 'Bestätigungs-E-Mail erneut senden'
      },
      return: {
        title: 'Zurück zur App',
        message: 'Sie können nun sicher zur App zurückkehren.',
        auto_close: 'Dieses Fenster schließt sich automatisch in'
      },
      my_recordings: {
        title: 'Meine Aufnahmen'
      },
      consents: {
        title: 'Einwilligungen und Dokumente',
        description:
          'Die vom Projekt geforderten Bedingungen und Richtlinien sowie Ihre erteilten Einwilligungen.',
        outstanding_title: 'Benötigt Ihre Zustimmung',
        outstanding_banner:
          'Bitte bestätigen Sie die erforderlichen Dokumente, um den vollen Zugriff wiederherzustellen.',
        accepted_on: 'Bestätigt',
        revoked_on: 'Widerrufen',
        version_label: 'Version',
        effective_from: 'Gültig ab',
        required_badge: 'Erforderlich',
        optional_badge: 'Optional',
        accept: 'Ich stimme zu',
        revoke: 'Einwilligung widerrufen',
        read: 'Dokument lesen',
        empty: 'Dieses Projekt verlangt noch keine Dokumente.',
        load_error: 'Die Dokumente konnten nicht geladen werden.',
        types: {
          terms: 'Nutzungsbedingungen',
          privacy: 'Datenschutzerklärung',
          processing: 'Auftragsverarbeitung',
          marketing: 'Marketing-Einwilligung',
          cookies: 'Cookie-Richtlinie'
        }
      },

      users: {
        unknown_email: 'Unbekannte E-Mail',
        unknown_nickname: 'kein Spitzname',
        unknown_city: 'kein Ort',
        email_verified: 'Verifiziert',
        email_unverified: 'Nicht verifiziert'
      }
    },

    auth: {
      login: {
        title: 'Anmeldung'
      },
      register: {
        steps: {
          email: 'E-Mail',
          personal_info: 'Persönliche Daten',
          location: 'Ort',
          password: 'Passwort',
          confirmation: 'Bestätigung',
          creating_account: 'Konto wird erstellt',
          done: 'Fertig'
        },
        email_exists: {
          prefix:
            'Diese E-Mail ist bereits registriert. Wenn Sie Ihr Passwort vergessen haben, können Sie es',
          link: 'hier zurücksetzen',
          suffix: '.'
        },
        agreement: {
          prefix: 'Durch die Teilnahme am Citizen-Science-Projekt',
          link: 'stimme ich den Nutzungsbedingungen zu',
          suffix: '.'
        },
        nickname_hint:
          'Wenn Sie nichts angeben, wird Ihr voller Name auf der Website angezeigt.',
        postal_code_hint:
          'Optional; wenn Sie ihn ausfüllen, erhalten Sie Neuigkeiten aus Ihrer Region.',
        city_hint: 'Optional, wird in Ihrem Profil angezeigt.',
        password_hint:
          'Das Passwort muss mindestens 8 Zeichen, einen Großbuchstaben und eine Ziffer enthalten.',
        password_invalid: 'Das Passwort erfüllt nicht die Anforderungen.',
        password_mismatch: 'Die Passwörter stimmen nicht überein.',
        summary: {
          title: 'Ist so alles korrekt?',
          email: 'E-Mail:',
          name: 'Vorname:',
          surname: 'Nachname:',
          nickname: 'Spitzname:',
          postal_code: 'PLZ:',
          city: 'Ort:',
          terms: 'Ich stimme den Nutzungsbedingungen zu.'
        },
        status: {
          creating_account_wait: 'Ihr Konto wird erstellt, bitte warten…',
          creating_account: 'Konto wird erstellt…',
          success_title: 'Glückwunsch! Ihr Konto wurde erstellt.',
          success_message:
            'In Kürze erhalten Sie per E-Mail einen Link, mit dem Sie Ihr Konto verifizieren.'
        }
      },
      reset_password: {
        title: 'Passwort vergessen',
        success: 'E-Mail erfolgreich gesendet',
        reset_title: 'Passwort zurücksetzen',
        reset_success: 'Ihr Passwort wurde erfolgreich geändert.',
        reset_failure:
          'Ihr Passwort konnte leider nicht geändert werden. Bitte versuchen Sie es erneut.'
      }
    },

    verification: {
      email: {
        success_message: 'Ihre E-Mail wurde erfolgreich verifiziert.',
        failure_message: 'Ihre E-Mail konnte leider nicht verifiziert werden.'
      }
    }
  }
};

type DotLeafPaths<T> =
  T extends Record<string, any>
    ? {
        [K in keyof T & string]: T[K] extends Record<string, any>
          ? `${K}.${DotLeafPaths<T[K]>}`
          : K;
      }[keyof T & string]
    : never;

type TranslationObjects = (typeof translations)[keyof typeof translations];
export type TranslationIdentifier = DotLeafPaths<TranslationObjects>;
